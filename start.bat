@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Garden Wonders — запуск сайта
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js не найден. Установите Node.js 18 или новее: https://nodejs.org/
  pause
  exit /b 1
)
if not exist node_modules (
  echo Устанавливаем необходимые компоненты...
  call npm install
  if errorlevel 1 (
    echo Не удалось установить компоненты.
    pause
    exit /b 1
  )
)
echo.
echo Запускаем сайт. Не закрывайте это окно во время работы.
call npm start
pause
