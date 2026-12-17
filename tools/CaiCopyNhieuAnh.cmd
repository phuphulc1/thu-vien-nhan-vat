@echo off
rem Cai 1 lan tren may Windows: cho phep trang Thu vien nhan vat copy nhieu anh 1 lan (Ctrl+V vao Discord ra du anh).
rem Chi ghi vao HKCU (khong can quyen admin). Go cai: chay lai file nay voi tham so /go
set "D=%LOCALAPPDATA%\CharLib"
if /i "%~1"=="/go" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%D%\charlib-copy.ps1" -Uninstall
  pause
  exit /b
)
if not exist "%D%" mkdir "%D%"
powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol='Tls12'; Invoke-WebRequest 'https://phuphulc1.github.io/thu-vien-nhan-vat/tools/charlib-copy.ps1' -UseBasicParsing -OutFile (Join-Path $env:LOCALAPPDATA 'CharLib\charlib-copy.ps1')"
if errorlevel 1 (
  echo Khong tai duoc helper. Kiem tra mang roi chay lai.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%D%\charlib-copy.ps1" -Install
pause
