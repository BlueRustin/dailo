# Windows SMTC (System Media Transport Controls) Live Sync Daemon
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.Streams.IRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime] | Out-Null
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$global:asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$global:asStreamMethod = [System.IO.WindowsRuntimeStreamExtensions].GetMethod("AsStream", [Type[]]@([Windows.Storage.Streams.IRandomAccessStream]))

function AwaitTask($WinRtTask, $ResultType, $TimeoutMs = 1200) {
    if (-not $WinRtTask) { return $null }
    try {
        $asTask = $global:asTaskGeneric.MakeGenericMethod($ResultType)
        $netTask = $asTask.Invoke($null, @($WinRtTask))
        $netTask.Wait($TimeoutMs) | Out-Null
        return $netTask.Result
    } catch {
        return $null
    }
}

function GetSessionManager() {
    try {
        $mgrTask = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()
        return (AwaitTask $mgrTask ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]) 1500)
    } catch {
        return $null
    }
}

function GetCurrentMediaSession($manager) {
    if (-not $manager) { return $null }
    try {
        $session = $manager.GetCurrentSession()
        if (-not $session) {
            $all = $manager.GetSessions()
            if ($all -and $all.Count -gt 0) {
                $session = $all[0]
            }
        }
        return $session
    } catch {
        return $null
    }
}

$global:cachedThumbTrack = ""
$global:cachedThumbBase64 = ""
$global:prevTrackThumbBase64 = ""
$global:trackChangeTime = $null
$global:thumbRetries = 0

function ExtractThumbnail($props, $trackKey, $cleanApp) {
    if (-not $props -or -not $props.Thumbnail) { return "" }
    try {
        $openTask = $props.Thumbnail.OpenReadAsync()
        $stream = AwaitTask $openTask ([Windows.Storage.Streams.IRandomAccessStreamWithContentType]) 1200
        $method = if ($global:asStreamMethod) { $global:asStreamMethod } else { [System.IO.WindowsRuntimeStreamExtensions].GetMethod("AsStream", [Type[]]@([Windows.Storage.Streams.IRandomAccessStream])) }
        if ($stream -and $method) {
            $netStream = $method.Invoke($null, @($stream))
            if ($netStream -and $netStream.Length -gt 0 -and $netStream.Length -lt 10000000) {
                $ms = New-Object System.IO.MemoryStream
                $netStream.CopyTo($ms)
                $bytes = $ms.ToArray()
                $netStream.Dispose()
                $ms.Dispose()

                # If from a browser app (Brave, Chrome, Edge, Firefox, Opera), check if it's the browser's own app icon
                if ($cleanApp -match '(?i)(brave|chrome|msedge|edge|firefox|opera)' -and $bytes.Length -gt 24) {
                    if ($bytes[0] -eq 0x89 -and $bytes[1] -eq 0x50 -and $bytes[2] -eq 0x4E -and $bytes[3] -eq 0x47) {
                        $w = ([int]$bytes[16] -shl 24) -bor ([int]$bytes[17] -shl 16) -bor ([int]$bytes[18] -shl 8) -bor [int]$bytes[19]
                        $h = ([int]$bytes[20] -shl 24) -bor ([int]$bytes[21] -shl 16) -bor ([int]$bytes[22] -shl 8) -bor [int]$bytes[23]
                        if ($w -eq $h -and $w -le 256) {
                            # Square app icon from browser (e.g. 256x256 Brave Lion logo), NOT media cover art!
                            return ""
                        }
                    }
                }

                $b64 = [Convert]::ToBase64String($bytes)
                return $b64
            }
            if ($netStream) { $netStream.Dispose() }
        }
    } catch {}
    return ""
}

function ExtractStateJson($session, $passedProps = $null, $passedInfo = $null) {
    if (-not $session) {
        return '{"active":false}'
    }
    try {
        $props = if ($passedProps) { $passedProps } else {
            $propsTask = $session.TryGetMediaPropertiesAsync()
            AwaitTask $propsTask ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties]) 500
        }
        $info = if ($passedInfo) { $passedInfo } else { $session.GetPlaybackInfo() }

        $title = if ($props -and $props.Title) { $props.Title } else { "Unknown Title" }
        $artist = if ($props -and $props.Artist) { $props.Artist } else { "" }
        $album = if ($props -and $props.AlbumTitle) { $props.AlbumTitle } else { "" }
        $trackKey = "$title|$artist"

        $appId = $session.SourceAppUserModelId
        $cleanApp = if ($appId) {
            $parts = $appId.Split("!")
            $last = $parts[$parts.Length - 1]
            $last.Replace(".exe", "").Replace(".app", "")
        } else { "Media" }

        $thumbBase64 = ""
        if ($trackKey -ne $global:cachedThumbTrack) {
            $global:prevTrackThumbBase64 = if ($global:cachedThumbBase64 -and $global:cachedThumbBase64 -ne "NONE") { $global:cachedThumbBase64 } else { "" }
            $global:cachedThumbTrack = $trackKey
            $global:cachedThumbBase64 = ""
            $global:thumbRetries = 0
            $global:trackChangeTime = [System.Diagnostics.Stopwatch]::StartNew()
        }

        if ($global:cachedThumbBase64 -and $global:cachedThumbBase64 -ne "NONE") {
            $thumbBase64 = $global:cachedThumbBase64
        } else {
            $candidate = ExtractThumbnail $props $trackKey $cleanApp
            if ($candidate) {
                # Reject stale thumbnail from previous track during the first 2.5s of track change
                $isStale = ($global:prevTrackThumbBase64 -and $candidate -eq $global:prevTrackThumbBase64 -and $global:trackChangeTime -and $global:trackChangeTime.ElapsedMilliseconds -lt 2500)
                if (-not $isStale) {
                    $global:cachedThumbBase64 = $candidate
                    $thumbBase64 = $candidate
                }
            }
            if (-not $global:cachedThumbBase64) {
                $global:thumbRetries++
                if ($global:thumbRetries -gt 150) {
                    # No album art provided after ~4 seconds
                    $global:cachedThumbBase64 = "NONE"
                }
            }
        }

        $pos = 0
        $dur = 0
        try {
            $time = $session.GetTimelineProperties()
            if ($time) {
                $pos = [Math]::Floor($time.Position.TotalSeconds)
                $dur = [Math]::Floor($time.EndTime.TotalSeconds)
            }
        } catch {}

        $res = [PSCustomObject]@{
            active = $true
            app = $cleanApp
            rawApp = $appId
            title = $title
            artist = $artist
            album = $album
            status = if ($info) { $info.PlaybackStatus.ToString() } else { "Unknown" }
            canPlay = if ($info -and $info.Controls) { $info.Controls.IsPlayEnabled } else { $true }
            canPause = if ($info -and $info.Controls) { $info.Controls.IsPauseEnabled } else { $true }
            canNext = if ($info -and $info.Controls) { $info.Controls.IsNextEnabled } else { $true }
            canPrev = if ($info -and $info.Controls) { $info.Controls.IsPreviousEnabled } else { $true }
            pos = $pos
            dur = $dur
            thumbnail = if ($thumbBase64) { "data:image/jpeg;base64,$thumbBase64" } else { "" }
        }
        return ($res | ConvertTo-Json -Compress)
    } catch {
        return '{"active":false}'
    }
}

$cmdFile = Join-Path $PSScriptRoot ".media_cmd"
if (Test-Path $cmdFile) { Remove-Item $cmdFile -Force -ErrorAction SilentlyContinue }

$mgr = GetSessionManager
if (-not $mgr) {
    [Console]::WriteLine('{"active":false,"error":"SMTC manager unavailable"}')
    [Console]::Out.Flush()
}

$currentSession = GetCurrentMediaSession $mgr
$lastJson = ExtractStateJson $currentSession
[Console]::WriteLine($lastJson)
[Console]::Out.Flush()

$lastFullStateKey = ""
$lastPoll = [System.Diagnostics.Stopwatch]::StartNew()

while ($true) {
    try {
        # 1. Process command file
        if ([System.IO.File]::Exists($cmdFile)) {
            try {
                $cmd = [System.IO.File]::ReadAllText($cmdFile).Trim()
                [System.IO.File]::Delete($cmdFile)
            } catch {
                $cmd = ""
            }

            if ($cmd) {
                if (-not $mgr) { $mgr = GetSessionManager }
                $sess = GetCurrentMediaSession $mgr
                if ($sess) {
                    $cmdLower = $cmd.ToLower()
                    if ($cmdLower -eq "toggle") {
                        $t = $sess.TryTogglePlayPauseAsync()
                        [void](AwaitTask $t ([bool]) 500)
                    } elseif ($cmdLower -eq "play") {
                        $t = $sess.TryPlayAsync()
                        [void](AwaitTask $t ([bool]) 500)
                    } elseif ($cmdLower -eq "pause") {
                        $t = $sess.TryPauseAsync()
                        [void](AwaitTask $t ([bool]) 500)
                    } elseif ($cmdLower -eq "next") {
                        $t = $sess.TrySkipNextAsync()
                        [void](AwaitTask $t ([bool]) 500)
                        $global:cachedThumbTrack = ""
                        $global:cachedThumbBase64 = ""
                        $global:thumbRetries = 0
                    } elseif ($cmdLower -eq "prev") {
                        $t = $sess.TrySkipPreviousAsync()
                        [void](AwaitTask $t ([bool]) 500)
                        $global:cachedThumbTrack = ""
                        $global:cachedThumbBase64 = ""
                        $global:thumbRetries = 0
                    } elseif ($cmdLower -match "^seek\s*(\d+)$") {
                        $sec = [double]$Matches[1]
                        $ticks = [long](([TimeSpan]::FromSeconds($sec)).Ticks)
                        $t = $sess.TryChangePlaybackPositionAsync($ticks)
                        [void](AwaitTask $t ([bool]) 500)
                    }

                    # Instant responsive burst after command
                    for ($k = 0; $k -lt 15; $k++) {
                        Start-Sleep -Milliseconds 20
                        $currentSession = GetCurrentMediaSession $mgr
                        if ($currentSession) {
                            $propsTask = $currentSession.TryGetMediaPropertiesAsync()
                            $props = AwaitTask $propsTask ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties]) 500
                            $freshJson = ExtractStateJson $currentSession $props
                            if ($freshJson -ne $lastJson) {
                                [Console]::WriteLine($freshJson)
                                [Console]::Out.Flush()
                                $lastJson = $freshJson
                                $lastFullStateKey = "FORCED"
                            }
                            # Once thumbnail is obtained for the new track, end burst early
                            if ($props) {
                                $tKey = "$($props.Title)|$($props.Artist)"
                                if ($global:cachedThumbTrack -eq $tKey -and $global:cachedThumbBase64) {
                                    break
                                }
                            }
                        }
                    }
                }
            }
        }

        # 2. Responsive polling every 250ms (low CPU, instant burst on command)
        if ($lastPoll.ElapsedMilliseconds -gt 250) {
            $lastPoll.Restart()
            if (-not $mgr) { $mgr = GetSessionManager }
            $currentSession = GetCurrentMediaSession $mgr

            if ($currentSession) {
                $info = $currentSession.GetPlaybackInfo()
                $statusStr = if ($info) { $info.PlaybackStatus.ToString() } else { "" }
                $propsTask = $currentSession.TryGetMediaPropertiesAsync()
                $props = AwaitTask $propsTask ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties]) 500
                $titleStr = if ($props) { $props.Title } else { "" }
                $artistStr = if ($props) { $props.Artist } else { "" }
                $trackKey = "$titleStr|$artistStr"
                
                $posSec = 0
                if ($statusStr -eq "Playing") {
                    try {
                        $time = $currentSession.GetTimelineProperties()
                        if ($time) { $posSec = [Math]::Floor($time.Position.TotalSeconds) }
                    } catch {}
                }
                
                $hasThumb = if ($trackKey -eq $global:cachedThumbTrack -and $global:cachedThumbBase64 -and $global:cachedThumbBase64 -ne "NONE") { "1" } else { "0" }
                $needThumb = ($trackKey -ne $global:cachedThumbTrack -or (-not $global:cachedThumbBase64 -and $global:thumbRetries -lt 250))
                $stateKey = "$($currentSession.SourceAppUserModelId)|$titleStr|$artistStr|$statusStr|$posSec|$hasThumb"

                # If state changed OR if we are waiting for a new track's thumbnail:
                if ($stateKey -ne $lastFullStateKey -or $needThumb) {
                    $lastFullStateKey = $stateKey
                    $freshJson = ExtractStateJson $currentSession $props $info
                    if ($freshJson -ne $lastJson) {
                        [Console]::WriteLine($freshJson)
                        [Console]::Out.Flush()
                        $lastJson = $freshJson
                    }
                }
            } else {
                if ($lastFullStateKey -ne "NONE") {
                    $lastFullStateKey = "NONE"
                    [Console]::WriteLine('{"active":false}')
                    [Console]::Out.Flush()
                }
            }
        }
    } catch {
        Start-Sleep -Milliseconds 60
    }

    Start-Sleep -Milliseconds 60
}
