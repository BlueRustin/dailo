$WshShell = New-Object -comObject WScript.Shell
$DesktopPath = [Environment]::GetFolderPath("Desktop")
$TargetDir = Split-Path -Parent $PSScriptRoot
$Shortcut = $WshShell.CreateShortcut("$DesktopPath\Launch Dailo.lnk")
$Shortcut.TargetPath = "$TargetDir\node_modules\electron\dist\electron.exe"
$Shortcut.Arguments = """$TargetDir"""
$Shortcut.WorkingDirectory = "$TargetDir"
$Shortcut.IconLocation = "$TargetDir\node_modules\electron\dist\electron.exe, 0"
$Shortcut.Save()
Write-Output "Shortcut saved to $DesktopPath\Launch Dailo.lnk"
