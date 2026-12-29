@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto missing
node -e "if (Number(process.versions.node.split('.')[0]) < 24) process.exit(1)"
if errorlevel 1 goto missing
if not exist node_modules\.package-lock.json call npm ci --include=dev
if errorlevel 1 goto failed
call npm run build
if errorlevel 1 goto failed
echo Open http://localhost:3000 in your browser when Meridian is listening. Keep this window open.
call npm start
goto end
:missing
echo Install Node.js 24 LTS from https://nodejs.org/ and try again.
goto end
:failed
echo Setup failed. Check the errors above and see README.md.
:end
pause
