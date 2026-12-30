#!/usr/bin/env bash
# Try everything with stand-in networks and a sample AI: no keys, no real accounts. Ctrl+C stops everything.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.dotnet:$PATH"
# HOST_IP=192.168.1.21 ./demo.sh lets others on the same network open it. Anyone who does is an admin of the sample data.
export HOST_IP="${HOST_IP:-}"
for port in 3000 5080 5091; do
  if lsof -nP -iTCP:$port -sTCP:LISTEN >/dev/null; then echo "Port $port is in use. Stop what runs there first."; exit 1; fi
done
docker start marketplace-sql >/dev/null
[ -d node_modules ] || npm ci
npm run build
trap 'kill $(jobs -p) 2>/dev/null' EXIT
node dev/fake-networks.mjs &
S=Marketplace__Social__
(cd ../Marketplace-Api/src/Marketplace.Api && dotnet build -v q --nologo && exec env ASPNETCORE_ENVIRONMENT=Development ASPNETCORE_URLS=http://localhost:5080 \
  Marketplace__PublicUrl=http://${HOST_IP:-localhost}:3000 Marketplace__OpenAi__ApiKey=demo Marketplace__OpenAi__BaseUrl=http://localhost:5091/openai \
  ${S}FakeBase=http://localhost:5091 ${S}MetaAppId=demo ${S}MetaAppSecret=demo ${S}InstagramAppId=demo ${S}InstagramAppSecret=demo \
  ${S}LinkedInClientId=demo ${S}LinkedInClientSecret=demo ${S}GoogleClientId=demo ${S}GoogleClientSecret=demo dotnet bin/Debug/net10.0/Marketplace.Api.dll) &
until curl -sf localhost:5080/health >/dev/null; do sleep 0.5; done
# A user of its own, so stand-in connections never mix with real ones.
USER_ID=demo-user node server.mjs
