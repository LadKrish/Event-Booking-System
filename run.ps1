Start-Process -NoNewWindow -FilePath "backend\.venv\Scripts\python.exe" -ArgumentList "backend\manage.py runserver"
Set-Location frontend
npm run dev
