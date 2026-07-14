@echo off
title ROOCH Holding Presentation Server
echo =======================================================
echo     ROOCH Holding Inc. Interactive Presentation
echo =======================================================
echo.
echo Starting local live-reload web server...
echo.

:: Detect Python
where python >nul 2>nul
if %errorlevel% equ 0 (
    :: Run the custom live-reload python server
    python server.py
) else (
    echo Python was not found in your PATH.
    echo Opening index.html directly in your default browser...
    echo (Note: Live reload and CORS assets require a Python installation)
    echo.
    start "" "index.html"
    pause
)
