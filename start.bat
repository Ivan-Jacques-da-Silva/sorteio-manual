@echo off
echo 🚀 Iniciando aplicação Sorteio Manual...

echo 🔧 Iniciando backend na porta 4000...
start "Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak >nul

echo 🎨 Iniciando frontend na porta 5173...
start "Frontend" cmd /k "cd frontend && npm run dev"

echo ✅ Aplicação iniciada!
echo 📍 Frontend: http://localhost:5173
echo 📍 Backend: http://localhost:4000
echo.
echo Para parar a aplicação, feche as janelas do terminal.
pause
