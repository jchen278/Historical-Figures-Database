
@echo off
cd %~dp0

:: 1. Fix the PATH syntax (remove internal quotes, wrap the whole assignment)
set "PATH=%C:\Users\benbe\downloads\oracledb\instantclient_19_20;%PATH%"

:: 2. Tell Oracle where to find tnsnames.ora and sqlnet.ora
:: Replace the path below with the folder that actually contains your .ora files
set "TNS_ADMIN=C:\Users\benbe\downloads\oracledb\instantclient_19_20\network\admin"

node server.js
exit /b 0