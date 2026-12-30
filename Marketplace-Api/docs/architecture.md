# Marketplace API: architecture

A standalone backend (ASP.NET Core on .NET 10 LTS, SQL Server) that any application can put its own UI on.
Doctor Diary becomes one client of it, with no special treatment.

## Who is who

| Party | What it is | How it proves itself |
|---|---|---|
| **Owner** | Us. Creates client apps, suspends them, issues keys | `X-Owner-Key` (from the server's settings) |
| **Client app** | An application such as Doctor Diary | `X-Api-Key`, from its own server's address only |
| **Admin** | The client app's staff. Makes audiences and templates | A short-lived token with role `admin` |
| **End user** | The client app's customer, e.g. one clinic | A short-lived token with role `user` |

The client app signs its people in however it likes. Its **server** then swaps its API key for a token for that person
(`POST /v1/tokens`) and hands the token to its UI. The UI calls us directly with the token. The API key never reaches
a browser: a request that carries both a key and a browser `Origin` is refused.

## Decisions

| Topic | Decision | Why |
|---|---|---|
| Tenancy | Every row carries `ClientId`; the database layer filters on it and refuses to save across it | One client can never see another's data, even if an endpoint forgets to check |
| Templates | Each client app has its own library, made by its own admins | Product decision, 24 Dec 2026 |
| Businesses | Any. Admins describe audiences, with guidance the AI follows. Health rules apply whenever the subject is health | Product decision, 24 Dec 2026 |
| User details | Both ways: the client app sends them, or registers a profile address and we fetch them | Product decision, 24 Dec 2026 |
| Images | Drawn on the server from the design | Any UI gets the same picture, and nobody can publish something the design does not say |
| Pictures in designs | `media:{id}`, never a web address | No fetching of unknown addresses, no broken links |
| Social apps | One app per network, owned by us; free official APIs only | One review instead of one per client. X and YouTube community posts stay by hand |
| Columns | Ids are `int`. `nvarchar` only for text people write, `varchar` for the rest, a size limit on everything, `bit` for yes/no | Small, fast rows. `SchemaTests` fails when a new column breaks this. Large columns (designs, logins, pictures) are `max` with a check rule, because SQL Server takes no size above 8,000 bytes |
| Storage | Every table and index is page-compressed. Pictures, nearly all of the size, are kept as WebP and no larger than a design can show; the finished post is a JPEG, because the networks need one. `Cleaner` deletes what nothing uses | `SchemaTests` fails when a new table is not compressed |
| Many people at once | Changes that lock several tables take turns (`TakeTurns`), and a request that SQL Server cancels because of a deadlock is run again (`DeadlockRetry`). Turn on `READ_COMMITTED_SNAPSHOT` for the production database, as `dev/setup.sh` does | `DeadlockTests` |
| Times | UTC to the second everywhere, `datetime2(0)` | Same in the database, the code and the API. Each UI shows its user's own time |
| AI | Called only by the server, with daily limits per person and per client app, and a monthly limit per client app, counted one request at a time | The key stays private and a bill cannot run away |
| What the AI is told | One set of rules for every task, plus only what that task needs. Its answers have a fixed format, are checked, sent back once if wrong, and then put right or refused by our own code | `AiTests` fails when a field is sent or asked for without being explained |
| Connecting an account | The network sends the browser to the client app's page, and only the token of the person who started it can finish | Otherwise someone could send their own sign-in link to a victim, and the victim's Page would be connected to them |
| Publishing | A post is claimed in the database, each network's result is saved as it happens, and nothing is retried by itself | A post never goes out twice, even with several servers or a crash in the middle. When we cannot know, the message says so |

## Where things are

| Folder | What it does |
|---|---|
| `Security` | Keys, tokens, encryption, signed picture links, safe fetching of outside addresses |
| `Data` | Tables, and the rule that keeps client apps apart |
| `Designs` | The design format, its rules (cleaning, combining, avoiding overlaps) and the renderer |
| `Ai` | What the AI is asked, the answer formats, the limits |
| `Social` | One class for all networks' APIs, and one for connecting accounts and using their logins |
| `Posts` | The scheduler |
| `Endpoints` | The API itself. `Workspace` holds the "is this yours?" checks |

## Known limits

- Access is checked for each person, not for teams: two people of one business need the same `userId` to share a brand kit.
- The preview cache and the request limits are kept in memory, so with several servers each counts on its own. The AI usage limits are in the database and hold across servers.
- Pictures are stored in SQL Server. That is simple and backed up with the rest; move `MediaContent` to file storage if it grows past some tens of gigabytes.
- LinkedIn logins end after about 60 days and cannot be renewed in the background. Posting to LinkedIn company Pages needs LinkedIn's own approval.
