@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ============================================================
echo   FinançasPI - Controle de Despesas Mensal
echo ============================================================

python --version >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Python detectado! Iniciando servidor em http://localhost:8000 ...
    start "" "http://localhost:8000"
    python app.py
) else (
    echo [AVISO] O Python ainda nao esta instalado neste computador.
    echo Abrindo a aplicacao diretamente no navegador em Modo Local...
    start "" "%~dp0static\index.html"
    echo.
    echo A aplicacao ja foi aberta no seu navegador e esta pronta para uso!
    echo (Para rodar via servidor Python + SQLite depois, instale o Python em https://python.org)
    echo.
    pause
)
