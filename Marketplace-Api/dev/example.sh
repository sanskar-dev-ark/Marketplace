#!/usr/bin/env bash
# Walks through the whole API once against a server running on this computer, without AI or social accounts.
# Everything a client app needs to do is here, in order. The picture lands in example.jpg.
set -euo pipefail
cd "$(dirname "$0")/.."
API=${API:-http://localhost:5080}
owner=$(python3 -c "import json; print(json.load(open('src/Marketplace.Api/appsettings.Local.json'))['Marketplace']['OwnerKey'])")
call() { local method=$1 path=$2 auth=$3; shift 3; curl -sS --fail-with-body -X "$method" "$API$path" -H "$auth" -H 'Content-Type: application/json' "$@"; }
field() { python3 -c "import json,sys; d=json.load(sys.stdin); [d := d[int(k) if k.isdigit() else k] for k in sys.argv[1].split('.')]; print(d)" "$1"; }

echo "1. The owner adds a client app and gives it a key"
client=$(call POST /v1/owner/clients "X-Owner-Key: $owner" -d '{"name":"Example app","allowedOrigins":["http://localhost:3000"]}' | field id)
key=$(call POST "/v1/owner/clients/$client/keys" "X-Owner-Key: $owner" -d '{"name":"server","canAdmin":true,"allowedIps":["127.0.0.1","::1"]}' | field key)

echo "2. The client app's server sends a user's details and gets tokens"
call PUT /v1/users/clinic-42 "X-Api-Key: $key" -d '{"name":"City Eye Care","tagline":"See better","description":"Eye clinic for families","primaryColor":"#0B6E4F"}' >/dev/null
admin="Authorization: Bearer $(call POST /v1/tokens "X-Api-Key: $key" -d '{"userId":"staff-1","role":"admin"}' | field token)"
user="Authorization: Bearer $(call POST /v1/tokens "X-Api-Key: $key" -d '{"userId":"clinic-42"}' | field token)"

echo "3. An admin adds an audience and a template"
audience=$(call POST /v1/admin/audiences "$admin" -d '{"name":"Families","description":"Parents with children","guidance":"Warm and simple. Speak to the parent."}' | field id)
template=$(call POST /v1/admin/templates "$admin" -d '{"name":"Camp","type":"Event","published":true,"audienceId":'"$audience"',"design":{
  "background":{"type":"gradient","color":"primary","color2":"primaryDark","angle":60},"elements":[
  {"type":"shape","shape":"circle","x":720,"y":-140,"w":560,"h":560,"color":"white","opacity":0.08},
  {"type":"text","role":"badge","text":"Free camp","x":64,"y":80,"w":300,"h":70,"fill":"white","color":"primary","size":34,"align":"center","valign":"middle","radius":35},
  {"type":"text","role":"headline","text":"Free eye check-up for the whole family","x":64,"y":220,"w":900,"h":340,"size":104,"color":"white"},
  {"type":"text","role":"detail","text":"Sunday, 9 AM to 1 PM","x":64,"y":600,"w":900,"h":70,"color":"white"},
  {"type":"text","role":"cta","text":"Book a visit","x":64,"y":720,"w":340,"h":96,"fill":"white","color":"primary","size":40,"align":"center","valign":"middle"},
  {"type":"brand","x":64,"y":900,"w":700,"h":116}]}}' | field id)

echo "4. The user makes a brand kit from those details and starts from the template"
call POST /v1/brand-kits/from-profile "$user" >/dev/null
design=$(call POST /v1/designs/from-template "$user" -d '{"templateId":'"$template"'}')
call POST /v1/designs/render "$user" -d "$design" -o example.jpg

echo "5. The user saves it as a post for X"
post=$(python3 -c "import json,sys; print(json.dumps({'action':'schedule','scheduledAt':sys.argv[2],'networks':['x'],'caption':'Free eye check-up this Sunday.','design':json.loads(sys.argv[1])['design']}))" "$design" "$(python3 -c "import datetime; print((datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(days=1)).isoformat())")")
call POST /v1/posts "$user" -d "$post" | field status
echo "Done. Client app $client was left in the development database."
