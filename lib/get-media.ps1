param([string]$action)

[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.Streams.IRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime] | Out-Null
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asStreamMethod = [System.IO.WindowsRuntimeStreamExtensions].GetMethod("AsStream", [Type[]]@([Windows.Storage.Streams.IRandomAccessStream]))

function AwaitTask($WinRtTask, $ResultType) {
    if (-not $WinRtTask) { return $null }
    try {
        $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
        $netTask = $asTask.Invoke($null, @($WinRtTask))
        $netTask.Wait(2500) | Out-Null
        return $netTask.Result
    } catch {
        return $null
    }
}

$mgrTask = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()
$mgr = AwaitTask $mgrTask ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])

if (-not $mgr) {
    Write-Output '{"error":"No session manager"}'
    exit 0
}

$session = $mgr.GetCurrentSession()
if (-not $session) {
    $all = $mgr.GetSessions()
    if ($all -and $all.Count -gt 0) {
        $session = $all[0]
    }
}

if (-not $session) {
    Write-Output '{"active":false}'
    exit 0
}

if ($action) {
    $actLower = $action.ToLower()
    if ($actLower -eq "play") {
        $t = $session.TryPlayAsync()
        [void](AwaitTask $t ([bool]))
    } elseif ($actLower -eq "pause") {
        $t = $session.TryPauseAsync()
        [void](AwaitTask $t ([bool]))
    } elseif ($actLower -eq "toggle") {
        $t = $session.TryTogglePlayPauseAsync()
        [void](AwaitTask $t ([bool]))
    } elseif ($actLower -eq "next") {
        $t = $session.TrySkipNextAsync()
        [void](AwaitTask $t ([bool]))
    } elseif ($actLower -eq "prev") {
        $t = $session.TrySkipPreviousAsync()
        [void](AwaitTask $t ([bool]))
    } elseif ($actLower -match "^seek\s*(\d+)$") {
        $sec = [double]$Matches[1]
        $ticks = [long](([TimeSpan]::FromSeconds($sec)).Ticks)
        $t = $session.TryChangePlaybackPositionAsync($ticks)
        [void](AwaitTask $t ([bool]))
    }
}

$propsTask = $session.TryGetMediaPropertiesAsync()
$props = AwaitTask $propsTask ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
$info = $session.GetPlaybackInfo()

$appId = $session.SourceAppUserModelId
$cleanApp = if ($appId) {
    $parts = $appId.Split("!")
    $last = $parts[$parts.Length - 1]
    $last.Replace(".exe", "").Replace(".app", "")
} else { "Media" }

$thumbBase64 = ""
try {
    if ($props -and $props.Thumbnail -and $asStreamMethod) {
        $streamRef = $props.Thumbnail
        $openTask = $streamRef.OpenReadAsync()
        $stream = AwaitTask $openTask ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
        if ($stream) {
            $netStream = $asStreamMethod.Invoke($null, @($stream))
            if ($netStream -and $netStream.Length -gt 0 -and $netStream.Length -lt 4000000) {
                $ms = New-Object System.IO.MemoryStream
                $netStream.CopyTo($ms)
                $bytes = $ms.ToArray()
                $netStream.Dispose()
                $ms.Dispose()

                # If from a browser app, check if it's the browser's own app icon
                $isIcon = $false
                if ($cleanApp -match '(?i)(brave|chrome|msedge|edge|firefox|opera)' -and $bytes.Length -gt 24) {
                    if ($bytes[0] -eq 0x89 -and $bytes[1] -eq 0x50 -and $bytes[2] -eq 0x4E -and $bytes[3] -eq 0x47) {
                        $w = ([int]$bytes[16] -shl 24) -bor ([int]$bytes[17] -shl 16) -bor ([int]$bytes[18] -shl 8) -bor [int]$bytes[19]
                        $h = ([int]$bytes[20] -shl 24) -bor ([int]$bytes[21] -shl 16) -bor ([int]$bytes[22] -shl 8) -bor [int]$bytes[23]
                        if ($w -eq $h -and $w -le 256) { $isIcon = $true }
                    }
                }
                if (-not $isIcon) {
                    $thumbBase64 = [Convert]::ToBase64String($bytes)
                }
            }
            if ($netStream) { $netStream.Dispose() }
        }
    }
} catch {}

$pos = 0
$dur = 0
try {
    $time = $session.GetTimelineProperties()
    if ($time) {
        $pos = [Math]::Floor($time.Position.TotalSeconds)
        $dur = [Math]::Floor($time.EndTime.TotalSeconds)
    }
} catch {}

[PSCustomObject]@{
    active = $true
    app = $cleanApp
    rawApp = $appId
    title = if ($props) { $props.Title } else { "" }
    artist = if ($props) { $props.Artist } else { "" }
    album = if ($props) { $props.AlbumTitle } else { "" }
    status = if ($info) { $info.PlaybackStatus.ToString() } else { "Unknown" }
    canPlay = if ($info -and $info.Controls) { $info.Controls.IsPlayEnabled } else { $true }
    canPause = if ($info -and $info.Controls) { $info.Controls.IsPauseEnabled } else { $true }
    canNext = if ($info -and $info.Controls) { $info.Controls.IsNextEnabled } else { $true }
    canPrev = if ($info -and $info.Controls) { $info.Controls.IsPreviousEnabled } else { $true }
    pos = $pos
    dur = $dur
    thumbnail = if ($thumbBase64) { "data:image/jpeg;base64,$thumbBase64" } else { "" }
} | ConvertTo-Json -Compress
