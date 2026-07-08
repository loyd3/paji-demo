@echo off
echo PAJI Cloud - 本地开发启动（需先 docker compose -f docker-compose.yml up -d 启动 MySQL）
echo MySQL 端口: 3307

set MYSQL_HOST=localhost
set MYSQL_PORT=3307

start "paji-auth" cmd /k "cd /d %~dp0paji-auth && set MYSQL_PORT=3307&& mvn spring-boot:run"
timeout /t 8 /nobreak >nul
start "paji-business" cmd /k "cd /d %~dp0paji-modules\paji-business && set MYSQL_PORT=3307&& mvn spring-boot:run"
timeout /t 5 /nobreak >nul
start "paji-system" cmd /k "cd /d %~dp0paji-modules\paji-system && set MYSQL_PORT=3307&& mvn spring-boot:run"
timeout /t 5 /nobreak >nul
start "paji-gateway" cmd /k "cd /d %~dp0paji-gateway && mvn spring-boot:run"

echo Gateway: http://localhost:8080  (Docker 部署为 9080)
