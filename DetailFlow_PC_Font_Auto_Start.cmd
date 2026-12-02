@echo off
setlocal
cd /d "%~dp0"
rem DetailFlow v1.6.11 - Enumerate Windows-installed font FAMILY NAMES locally.
rem No files or font binaries are uploaded. No administrator permission required.
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Drawing; $fc=New-Object System.Drawing.Text.InstalledFontCollection; $names=@($fc.Families | ForEach-Object { $_.Name } | Sort-Object -Unique); $json=ConvertTo-Json -InputObject $names -Compress; [System.IO.File]::WriteAllText((Join-Path (Get-Location).Path 'js\pc-fonts-data.js'), ('window.DetailFlowNativeFonts = '+$json+';'), ([System.Text.UTF8Encoding]::new($false)))"
if errorlevel 1 echo Windows font scan was unavailable. DetailFlow will use its saved font list.
start "" "%~dp0index.html"
endlocal
