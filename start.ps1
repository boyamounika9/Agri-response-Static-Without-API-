Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "      Starting Agri-Response Application      " -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "[1/2] Starting Python Backend (FastAPI)..." -ForegroundColor Yellow
Start-Process "powershell.exe" -ArgumentList "-NoExit", "-Command", "cd backend; .\venv\Scripts\python.exe -m uvicorn main:app --reload --host 0.0.0.0 --port 8000" -WindowStyle Normal

Write-Host "[2/2] Starting Frontend App (Vite)..." -ForegroundColor Yellow
Start-Process "powershell.exe" -ArgumentList "-NoExit", "-Command", "npm run dev:client" -WindowStyle Normal

Write-Host ""
Write-Host "Both servers have been launched in separate PowerShell windows!" -ForegroundColor Green
Write-Host "- Frontend UI will be available at: http://localhost:5173"
Write-Host "- Backend API will be available at: http://localhost:8000"
Write-Host "- Backend Docs will be available at: http://localhost:8000/docs"
Write-Host ""
Write-Host "You can close this window now. To stop the servers, just close the two new console windows that opened." -ForegroundColor Gray
Read-Host "Press Enter to exit"
