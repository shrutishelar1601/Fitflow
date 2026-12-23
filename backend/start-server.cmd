@echo off
rem Double-click this file to start the FitFlow server. Close the window to stop it.
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
  echo Setting up the server for the first time...
  "%LOCALAPPDATA%\Programs\Python\Python313\python.exe" -m venv .venv || goto :error
  .venv\Scripts\python -m pip install -r requirements.txt || goto :error
)
if not exist .env .venv\Scripts\python init_env.py
echo FitFlow server running at http://127.0.0.1:8000  (API docs: http://127.0.0.1:8000/docs)
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
goto :eof
:error
echo Setup failed. Check that Python 3.13 is installed.
pause
