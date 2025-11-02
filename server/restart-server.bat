@echo off

echo Stopping any running server processes...
taskkill /f /im node.exe 2>nul || echo No node processes found

echo Cleaning build artifacts...
if exist dist rmdir /s /q dist
if exist src\schema.gql del src\schema.gql

echo Installing dependencies...
call npm install

echo Building the application...
call npm run build

echo Starting the server...
call npm run start:dev 