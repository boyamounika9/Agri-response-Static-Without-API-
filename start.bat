@echo off
echo ==============================================
echo       Starting Agri-Response Application      
echo ==============================================

echo [1/2] Starting Python Backend (FastAPI)...
start "Agri-Response Backend (Port 8000)" cmd /c "cd backend && .\venv\Scripts\python.exe -m uvicorn main:app --reload --host 0.0.0.0 --port 8000 || pause"

echo [2/2] Starting Frontend App (Vite)...
start "Agri-Response Frontend (Port 5173)" cmd /c "npm run dev:client || pause"

echo.
echo Both servers have been launched in separate windows!
echo - Frontend UI will be available at: http://localhost:5173
echo - Backend API will be available at: http://localhost:8000
echo - Backend Docs will be available at: http://localhost:8000/docs
echo.
echo You can close this window now. To stop the servers, just close the two new console windows that opened.
pause
