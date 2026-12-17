# Thu vien nhan vat - copy nhieu anh 1 lan (Windows)
# Trang web goi link charlib:copy/132,131,130 -> script tai cac avatar ve %TEMP%\CharLibCopy
# roi dua DANH SACH FILE vao clipboard (giong copy file trong Explorer) -> Ctrl+V vao Discord ra du cac anh.
param([string]$Link = '', [switch]$Install, [switch]$Uninstall)

$ErrorActionPreference = 'Stop'
$Base = 'https://phuphulc1.github.io/thu-vien-nhan-vat/'
$Key  = 'HKCU:\Software\Classes\charlib'

if ($Install) {
  $cmd = 'powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $PSCommandPath + '" "%1"'
  New-Item -Path $Key -Force | Out-Null
  Set-ItemProperty -Path $Key -Name '(default)' -Value 'URL:Thu vien nhan vat - Copy anh'
  Set-ItemProperty -Path $Key -Name 'URL Protocol' -Value ''
  New-Item -Path "$Key\shell\open\command" -Force | Out-Null
  Set-ItemProperty -Path "$Key\shell\open\command" -Name '(default)' -Value $cmd
  Write-Host 'Da cai xong. Quay lai trang, chon nhieu anh -> Copy anh -> "Copy tat ca 1 lan".'
  return
}
if ($Uninstall) {
  if (Test-Path $Key) { Remove-Item $Key -Recurse -Force }
  Write-Host 'Da go.'
  return
}

Add-Type -AssemblyName System.Windows.Forms, System.Drawing
function Show-Note([string]$text, [string]$icon = 'Info') {
  $n = New-Object System.Windows.Forms.NotifyIcon
  $n.Icon = [System.Drawing.SystemIcons]::Information
  $n.Visible = $true
  $n.ShowBalloonTip(2500, 'Thu vien nhan vat', $text, $icon)
  Start-Sleep -Milliseconds 2800
  $n.Dispose()
}

try {
  $nos = @(([uri]::UnescapeDataString($Link)) -replace '^charlib:(//)?(copy/?)?', '' -split '[^0-9]+' |
           Where-Object { $_ -ne '' } | ForEach-Object { [int]$_ } | Select-Object -Unique)
  if (-not $nos.Count) { throw 'Khong co anh nao' }
  if ($nos.Count -gt 200) { $nos = $nos[0..199] }

  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $wc = New-Object Net.WebClient
  $wc.Encoding = [Text.Encoding]::UTF8
  $data = $wc.DownloadString($Base + 'data.json') | ConvertFrom-Json

  $root = Join-Path $env:TEMP 'CharLibCopy'
  New-Item -ItemType Directory -Force -Path $root | Out-Null
  Get-ChildItem $root -Directory | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-1) } |
    Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
  $dir = Join-Path $root (Get-Date -Format 'yyyyMMdd_HHmmss_fff')
  New-Item -ItemType Directory -Force -Path $dir | Out-Null

  $files = @()
  foreach ($no in $nos) {
    $c = $data | Where-Object { $_.no -eq $no } | Select-Object -First 1
    if (-not $c -or -not $c.ap -or $c.ap -notmatch '^avt/[0-9]+\.png$') { continue }
    $name = ($c.name -replace '[\\/:*?"<>|]', '_') + '.png'
    $out = Join-Path $dir $name
    $wc.DownloadFile($Base + $c.ap, $out)
    $files += $out
  }
  if (-not $files.Count) { throw 'Khong tai duoc anh nao' }

  Set-Clipboard -LiteralPath $files
  Show-Note ("Da copy $($files.Count) anh - dan bang Ctrl+V")
} catch {
  Show-Note ('Loi copy anh: ' + $_.Exception.Message) 'Error'
}
