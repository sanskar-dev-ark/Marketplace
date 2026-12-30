#!/usr/bin/env bash
# Prepares this computer for development: a SQL Server in Docker, fresh random secrets, and the tables.
# Safe to run again: it keeps an existing database and existing secrets.
set -euo pipefail
cd "$(dirname "$0")/.."
name=marketplace-sql
port=14350
local=src/Marketplace.Api/appsettings.Local.json
random() { openssl rand -base64 "$1" | tr -d '\n'; }
password() { echo "$(openssl rand -hex 20)Aa1!"; }

umask 077
[ -f dev/.sa ] || password > dev/.sa
sa=$(cat dev/.sa)

if ! docker inspect $name >/dev/null 2>&1; then
  # Reachable from this computer only.
  MSSQL_SA_PASSWORD="$sa" docker run -d --name $name -e ACCEPT_EULA=Y -e MSSQL_PID=Developer -e MSSQL_MEMORY_LIMIT_MB=1536 -e MSSQL_SA_PASSWORD \
    -p 127.0.0.1:$port:1433 -v marketplace-sql:/var/opt/mssql mcr.microsoft.com/mssql/server:2022-latest >/dev/null
else
  docker start $name >/dev/null
fi

sql() { docker exec -i -e SQLCMDPASSWORD="$sa" $name /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -b "$@"; }
echo "Waiting for SQL Server..."
for _ in $(seq 60); do sql -Q "SELECT 1" >/dev/null 2>&1 && break; sleep 2; done

if [ ! -f $local ]; then
  app=$(password)
  sql >/dev/null <<SQL
IF DB_ID('marketplace') IS NULL CREATE DATABASE marketplace;
GO
ALTER DATABASE marketplace SET RECOVERY SIMPLE; -- a development database needs no growing log
GO
ALTER DATABASE marketplace SET READ_COMMITTED_SNAPSHOT ON WITH ROLLBACK IMMEDIATE; -- reading never waits for writing
GO
IF SUSER_ID('marketplace_app') IS NULL CREATE LOGIN marketplace_app WITH PASSWORD = '$app'; ELSE ALTER LOGIN marketplace_app WITH PASSWORD = '$app';
GO
USE marketplace;
IF USER_ID('marketplace_app') IS NULL CREATE USER marketplace_app FOR LOGIN marketplace_app;
ALTER ROLE db_datareader ADD MEMBER marketplace_app;
ALTER ROLE db_datawriter ADD MEMBER marketplace_app;
GO
SQL
  cat > $local <<JSON
{
  "ConnectionStrings": {
    "Marketplace": "Server=127.0.0.1,$port;Database=marketplace;User Id=marketplace_app;Password=$app;Encrypt=True;TrustServerCertificate=True",
    "Migrations": "Server=127.0.0.1,$port;Database=marketplace;User Id=sa;Password=$sa;Encrypt=True;TrustServerCertificate=True"
  },
  "Marketplace": {
    "PublicUrl": "http://localhost:5080",
    "OwnerKey": "$(openssl rand -hex 32)",
    "SigningKey": "$(random 48)",
    "EncryptionKey": "$(random 32)",
    "OpenAi": { "ApiKey": "" },
    "Social": {
      "MetaAppId": "", "MetaAppSecret": "", "MetaConfigId": "",
      "InstagramAppId": "", "InstagramAppSecret": "",
      "LinkedInClientId": "", "LinkedInClientSecret": "",
      "GoogleClientId": "", "GoogleClientSecret": ""
    }
  }
}
JSON
  echo "Wrote $local with new random secrets."
fi

(cd src/Marketplace.Api && dotnet run --no-launch-profile -- migrate)
echo "Ready. Start the API with: cd src/Marketplace.Api && dotnet run"
