@echo off
title Top Quality Super Market
color 0A
echo.
echo  =========================================
echo   Top Quality Super Market - Local Server
echo  =========================================
echo.
echo  جاري تشغيل الموقع...
echo  افتح المتصفح على: http://localhost:3000
echo.
echo  اضغط Ctrl+C لايقاف السيرفر
echo  =========================================
echo.
start "" http://localhost:3000
npx serve -p 3000 .
pause
