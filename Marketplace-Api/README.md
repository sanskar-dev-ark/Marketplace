# Marketplace API

A backend that any app can build its own UI on: brand kits, a template library with an AI designer, posts made three ways
(from a template, brand new, or from parts of several), social accounts, and a calendar that publishes on time.
ASP.NET Core on .NET 10, SQL Server.

- **Building an app on it?** Read [docs/guide.md](docs/guide.md).
- **Changing it?** Read [docs/architecture.md](docs/architecture.md).

## Run it on this computer

You need the .NET 10 SDK and Docker.

```bash
./dev/setup.sh                              # SQL Server in Docker, random secrets, tables
cd src/Marketplace.Api && dotnet run        # http://localhost:5080
```

In a second terminal, `./dev/example.sh` walks through the whole API and draws a picture. `dotnet test` runs every test on a
temporary database, with stand-ins for OpenAI and the networks, so no account is touched.

Your secrets are in `src/Marketplace.Api/appsettings.Local.json`, which Git ignores. Add your own there:

| Setting | For |
|---|---|
| `Marketplace:OpenAi:ApiKey` | Everything the AI does |
| `Marketplace:Social:MetaAppId`, `MetaAppSecret` | Facebook Pages |
| `Marketplace:Social:InstagramAppId`, `InstagramAppSecret` | Instagram |
| `Marketplace:Social:LinkedInClientId`, `LinkedInClientSecret` | LinkedIn |
| `Marketplace:Social:GoogleClientId`, `GoogleClientSecret` | Google Business Profile |

Without them the rest works, and those features answer that they are not switched on. X and YouTube community posts need no setup:
the person posts those by hand, because X charges for every call and YouTube has no API for it.

Optional, with their defaults: `Marketplace:KeepUnusedPicturesDays` (90) deletes pictures that no post, brand kit, profile or template
uses once they are that old, and `Marketplace:KeepAuditDays` (365) does the same for the record of who did what. 0 keeps everything.

In production the API refuses to start with weak secrets, without https, with the `sa` login, or with an unprotected connection to a
database on another machine.

Each social app must allow this return address: `{PublicUrl}/oauth/{network}/callback`, where network is `facebook`, `instagram`,
`linkedin` or `google_business`. Before people outside your own team can connect, Meta and Google have to approve your app.

## Add a client app

Only you can do this, with the owner key, from a server or terminal.

```bash
curl -X POST $API/v1/owner/clients -H "X-Owner-Key: $OWNER" -H "Content-Type: application/json" \
  -d '{"name":"Doctor Diary","allowedOrigins":["https://app.example.com"]}'
curl -X POST $API/v1/owner/clients/{id}/keys -H "X-Owner-Key: $OWNER" -H "Content-Type: application/json" \
  -d '{"name":"production server","canAdmin":true,"allowedIps":["203.0.113.7"]}'
```

`allowedIps` lists the servers that may use the key: addresses or ranges (`203.0.113.0/24`), or `*` for anywhere, which you should avoid.
From any other address the key is refused, and `GET /audit` shows `key.wrong_address`: if that was not you, revoke the key. If this API
runs behind a proxy, put the proxy's address in `Marketplace:TrustedProxies`, and never in `allowedIps`; otherwise every visitor looks like the proxy.

The key is shown once. The rest of `/v1/owner`:

| Call | Does |
|---|---|
| `GET /clients`, `PATCH /clients/{id}` | List; change name, origins, AI limits, profile address; `{"active":false}` stops the app at once |
| `GET /clients/{id}/keys`, `DELETE /keys/{keyId}` | List; revoke. Tokens made with a revoked key stop working immediately |
| `PATCH /keys/{keyId}` | `{"allowedIps":[...]}`: your server moved |
| `GET /clients/{id}/usage` | AI calls per day |
| `GET /audit` | Who did what |

AI limits per app, with their defaults: `dailyText` 300, `dailyPictures` 50, `monthlyText` 2000, `monthlyPictures` 300, and per person
`dailyTextPerUser` 150, `dailyPicturesPerUser` 25. When the AI needs a second try, that counts as well. Also set a hard spend limit in
your OpenAI project: it is the only protection if the OpenAI key itself is stolen.

### AI models

There is one OpenAI key, yours, in this server's settings. Client apps and people never add their own. Only the owner chooses models:

| Call | Does |
|---|---|
| `GET /models` | The models on offer and the usual ones |
| `PATCH /clients/{id}` `{"textModel":"gpt-6-luna","imageModel":""}` | For everyone in this client app |
| `PUT /clients/{id}/users/{userId}/models` `{"textModel":"gpt-6.2-astra"}` | For one person, such as an admin; `userId` is the client app's own id for them. Replaces both choices |
| `GET /clients/{id}/models` | The app's choice and the people with their own |

A person's choice comes before the app's, and the app's before the usual one; empty goes back. The usual models are `Marketplace:OpenAi:TextModel` and
`ImageModel`; `TextModels` and `ImageModels` list what is on offer, separated by spaces. A text model must support structured outputs and the
efforts `low` and `medium`. The AI limits count calls, not money, so lower them for an app that gets a dearer model.

To have us fetch user details instead of being sent them, set these on the client app:
`profileUrl` (with `{userId}` in it), `profileKeyHeader`, `profileKey`, and `profileFields`, which maps our names to theirs, e.g.
`{"name":"data.clinicName","description":"data.about","logoUrl":"data.logo"}`.

## Put it on a server

1. Create a database, and a login for the app with only `db_datareader` and `db_datawriter`.
2. Set the settings as environment variables, e.g. `Marketplace__OwnerKey`, `ConnectionStrings__Marketplace`. Make **new** secrets;
   never reuse the ones from your computer. The app refuses to start if one is missing or weak.
   - `Marketplace__OwnerKey`: `openssl rand -hex 32`
   - `Marketplace__SigningKey`: `openssl rand -base64 48`
   - `Marketplace__EncryptionKey`: `openssl rand -base64 32`. **Back this one up**: without it every social account has to be connected again.
   - `Marketplace__PublicUrl`: the https address. Instagram and Google fetch pictures and videos from it. A proxy in front must allow requests of 100 MB for `/v1/videos`.
   - `Marketplace__TrustedProxies`: the address of the proxy in front, if there is one. Without it every visitor seems to have the proxy's address.
3. Create or update the tables with a login that may change them: `ConnectionStrings__Migrations="..." dotnet Marketplace.Api.dll migrate`.
4. On Linux install `libfontconfig1` and `fonts-noto-core`, or Hindi, Gujarati and other Indian scripts come out as empty boxes.
