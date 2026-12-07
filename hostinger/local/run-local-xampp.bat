@echo off
setlocal
rem ------------------------------------------------------------------
rem  Exotica Agonda - run the full site (website + PHP API + MySQL)
rem  locally on Windows with XAMPP.  Open:  http://localhost/
rem ------------------------------------------------------------------
cd /d "%~dp0\..\.."
set "XAMPP=C:\xampp"

if not exist "%XAMPP%\php\php.exe" (
  echo [!] XAMPP not found at %XAMPP%.
  echo     Install XAMPP for Windows ^(PHP 8.x^) from https://www.apachefriends.org and run this again.
  pause & exit /b 1
)
if not exist "dist\public_html\index.html" (
  echo [!] dist\public_html is missing. Build it first:  npm install  then  npm run build:hostinger
  pause & exit /b 1
)

echo.
echo  1. Open the XAMPP Control Panel and START  Apache  and  MySQL.
echo  2. Then press any key here.
pause >nul

echo.
echo [1/4] Copying website to %XAMPP%\htdocs ...
if not exist "%XAMPP%\htdocs_original" (
  robocopy "%XAMPP%\htdocs" "%XAMPP%\htdocs_original" /E /NFL /NDL /NJH /NJS >nul
  echo       Original htdocs backed up to %XAMPP%\htdocs_original
)
if exist "%XAMPP%\htdocs\api\config.php" copy /y "%XAMPP%\htdocs\api\config.php" "%TEMP%\exotica-config.php" >nul
robocopy "dist\public_html" "%XAMPP%\htdocs" /MIR /XD dashboard img webalizer xampp /NFL /NDL /NJH /NJS >nul
if exist "%TEMP%\exotica-config.php" (
  copy /y "%TEMP%\exotica-config.php" "%XAMPP%\htdocs\api\config.php" >nul
  del "%TEMP%\exotica-config.php"
) else (
  copy /y "hostinger\local\config.local.php" "%XAMPP%\htdocs\api\config.php" >nul
)

echo [2/4] Creating database exotica_local ...
"%XAMPP%\mysql\bin\mysql.exe" -u root -e "CREATE DATABASE IF NOT EXISTS exotica_local CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
if errorlevel 1 ( echo [!] MySQL is not running. Start it in XAMPP and run again. & pause & exit /b 1 )
"%XAMPP%\mysql\bin\mysql.exe" -u root exotica_local < "hostinger\database\schema.sql"

echo [3/4] Admin account for http://localhost/admin/login/
set /p "ADMIN_EMAIL=      Admin email: "
set /p "ADMIN_PASS=      Admin password (min 10 chars): "
"%XAMPP%\php\php.exe" "hostinger\local\create-admin.php" "%XAMPP%\htdocs\api\config.php" "%ADMIN_EMAIL%" "%ADMIN_PASS%" "Admin"
set "ADMIN_PASS="

echo [4/4] Opening http://localhost/ ...
start "" "http://localhost/"
echo.
echo  Website : http://localhost/
echo  Admin   : http://localhost/admin/login/   (set room rates under Rooms before booking)
echo  Payments: put Razorpay TEST keys in %XAMPP%\htdocs\api\config.php
echo  To restore XAMPP's own start page later, copy %XAMPP%\htdocs_original back.
pause
