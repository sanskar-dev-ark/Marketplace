# Building an app on the Marketplace API

The full list of calls, with every field, is at `/openapi/v1.json`. Import it into Postman or Swagger UI.

## 1. Sign your people in

You sign people in your own way. Then **your server** swaps your API key for a token for that person:

```http
POST /v1/tokens
X-Api-Key: mk_...

{ "userId": "clinic-42", "role": "user" }
```

```json
{ "token": "eyJ...", "expiresAt": "2026-12-24T12:00:00Z", "role": "user" }
```

Give the token to your UI, which sends it as `Authorization: Bearer ...`. It lasts an hour; get a new one when a call answers 401.

- `userId` is your own id for the business, a UUID, a number or any text of up to 200 plain letters, digits and signs. A UUID may be in capitals or small letters. It is always the same id for the same business.
- Our own ids (templates, brand kits, posts...) are whole numbers. Times we answer with are UTC and end in `Z`; times you send may carry any offset, such as `2026-12-26T09:00:00+05:30`.
- `role` is `user`, or `admin` for your own staff. **Decide the role and the userId on your server from who is signed in, never from what the browser sends.** Whoever chooses them can act as that person.
- **Never put the API key in a web page or a mobile app.** Requests from a browser that carry it are refused.
- A web UI must run on one of your allowed origins; ask the owner to add yours.

## 2. Tell us about the business (your server)

```http
PUT /v1/users/clinic-42
X-Api-Key: mk_...

{ "name": "City Eye Care", "tagline": "See better", "description": "Eye clinic for families", "website": "https://...",
  "primaryColor": "#0B6E4F", "secondaryColor": "#1171EF", "logoUrl": "https://..." }
```

Send any of these, or `logoBase64` instead of `logoUrl`. Or ask the owner to register an address of yours that we fetch them from.
`description` matters most: it is what the AI writes from. Do not send patient or customer data; nothing here needs it.
`DELETE /v1/users/clinic-42` removes a user and everything they made.

## 3. Admin: the template library

| Step | Call |
|---|---|
| Describe who you want to reach. `guidance` is for the AI and never shown to users | `POST /v1/admin/audiences` `{name, description, guidance}` |
| Let the AI design | `POST /v1/admin/ai/generate` `{brief, type, audienceId, occasion, style, wantPicture, count}` → `options` |
| Create the picture, if you asked for one | `POST /v1/admin/ai/picture` `{design, subject}`, with the option's `picturePrompt` as `subject` |
| Change it in words | `POST /v1/admin/ai/refine` `{design, instruction}` |
| Save it, AI-made or your own | `POST /v1/admin/templates` `{name, type, audienceId, design, published}` |
| Change one element | `PATCH /v1/admin/templates/{id}/elements/{elementId}` `{text, color, size, x, y, ...}`; `POST` and `DELETE` add and remove; `PATCH .../background` |
| Publish | `PATCH /v1/admin/templates/{id}` `{"published": true}` |

Nothing the AI makes is saved until you save it. Send the `version` you loaded with a change, and you get a 409 instead of overwriting a colleague.

## 4. User: brand kit

`POST /v1/brand-kits/from-profile` makes one from step 2. `POST /v1/brand-kits` makes one from
`{name, tagline, description, primaryColor, secondaryColor, logoMediaId, audienceId}`. Upload a logo first with
`POST /v1/media?logo=true`, the file itself being the body. Pictures that nothing uses are deleted after 90 days. A user can have several; one is the default, used whenever you leave out `brandKitId`.

## 5. User: make a post, three ways

`GET /v1/templates?type=&audienceId=` lists the library. Each `previewUrl` is the template **in the user's own brand**, ready for an `<img>`.
`POST /v1/templates/suggest` `{brief}` lets the AI pick.

1. **From a template**: `POST /v1/designs/from-template` `{templateId}`. Add `"personalise": true` with a `topic`, and the AI rewrites the texts for this business and adds a caption.
2. **Brand new**: `POST /v1/designs/generate` `{brief, type, occasion, style, audienceId, wantPicture, count}`.
3. **From parts**: `POST /v1/designs/combine` `{"picks": {"background": "<templateId>", "headline": "<templateId>", "cta": "<templateId>"}}`. Leave out the parts you do not want. Each template's `parts` lists what it has. Add `"arrange": true` and the AI makes them fit, with an `instruction` if you like.

Then, for any of them:

| | |
|---|---|
| Change it in words | `POST /v1/designs/refine` `{design, instruction}` |
| Write texts and caption | `POST /v1/designs/copy` `{design, topic, tone, networks}`. Show `missing` to the user: facts such as a date that the AI refused to make up |
| Create or replace the picture | `POST /v1/designs/picture` `{design, subject}` |
| See it | `POST /v1/designs/render` `{design, size}` → a JPEG, exactly as it will be published |

The design is plain JSON that you hold and send back, so your UI can edit it freely between calls.

## 6. User: social accounts

1. `POST /v1/connections/{network}/start` `{"returnUrl": "https://your-app/social"}` → open `signInUrl`.
2. The person signs in and comes back to your `returnUrl` with `network`, `state` and `code` in the address (or `error`: `cancelled` or `failed`).
3. `POST /v1/connections/{network}/finish` `{state, code}`, with the same person's token.
4. If it answers `needsChoice`, show `GET .../choices` and send `POST .../select` `{id}`: they manage several Pages.

In a web app you can skip all of this: `Marketplace-Web/public/connect.js` is one file with the finished buttons.

`GET /v1/connections` shows every network: `available`, `connected`, `needsReconnect`, `byHand`, `canRead`, `captionLimit`.
`GET /v1/connections/{network}/activity` shows what is on the account, and for Google the reviews.

## 7. User: publish and calendar

```http
POST /v1/posts
{ "action": "schedule", "scheduledAt": "2026-12-27T09:00:00+05:30", "networks": ["facebook", "instagram", "x"],
  "caption": "...", "design": { }, "templateId": 7 }
```

`caption` can be at most 500 characters (280 for X). `action` is `draft`, `schedule` or `now`. We draw the picture and publish it. Ask `GET /v1/posts/{id}` how it went: `status`, and `results` per network.

- `byHand` (X, YouTube): show `message` and, for X, open `url`. The post is ready there, and the person presses Post.
- `failed`: show `message`. `POST /v1/posts/{id}/retry` tries only the failed networks. If the message says the post may have gone out, have the person look first.

### A video

1. `POST /v1/videos`, the file being the body: a plain MP4 with H.264 pictures, AAC sound or none, and its index at the front ("fast start"), 3 seconds to 10 minutes, at most 100 MB. The answer has its `id` and a `url` to play it.
2. Send the post as above with `"videoMediaId"`, and `"coverAtMs"` for the moment that is its cover. `design` is still needed: it is the cover where a network takes no video.

Facebook and LinkedIn get the video, Instagram gets it as a reel. Google Business Profile takes only photos, so it shows the cover. X and YouTube are done by hand.
A video is kept until 30 days after its post went out; one that no post uses is deleted after two days.

`GET /v1/calendar?from=&to=` gives `posts` made here, `fromNetworks` (what was posted directly on the accounts) and `problems`, if a network did not answer.

## Designs

A 1080 × 1080 canvas; elements are drawn in list order, first at the back.

| Element | Fields besides `x y w h` |
|---|---|
| `text`, one per `role`: `badge headline subline detail cta` | `text color fill size weight align valign uppercase radius` |
| `shape`: `rect circle triangle ring dots cross quote` | `color opacity radius shadow` |
| `picture` | `src radius` |
| `brand`: the user's logo and name | `align showLogo showName` |

- `background`: `type` is `solid`, `gradient` (`color`, `color2`, `angle`) or `picture` (`src`, `scrim` to darken it).
- Colours are `#RRGGBB`, or a token that follows the brand: `primary secondary primaryDark primaryLight secondaryLight ink muted white night`. Use tokens in templates.
- `src` is always `media:<id>` from an upload or the AI; web addresses are dropped. `pictures`, sent next to every design, gives each one's link for your own editor. Links last at least 12 hours.
- Text shrinks to fit its box, and turns light or dark if a brand's colour would make it unreadable.

## Errors and limits

```json
{ "error": { "code": "not_connected", "message": "Facebook is not connected. Connect it first." } }
```

Act on `code`; `message` can be shown to people. Fields without a value are left out of answers.

| Status | Codes |
|---|---|
| 400 | `invalid_request`, `caption_too_long`, `video_not_supported`, `sign_in_expired` |
| 401 | `invalid_key`, `invalid_token` (get a new token) |
| 403 | `not_allowed`, `key_in_browser`, `wrong_address` (the API key is used from a server that is not on its list), `link_expired` |
| 404 | `not_found`, also for something that belongs to someone else |
| 409 | `conflict` (also at the limit of 2,000 posts, 1,000 pictures, 60 videos or 50 brand kits per person), `brand_kit_required`, `not_connected`, `profile_incomplete`, `no_profile_url` |
| 413 | `too_large`: 1 MB, or 8 MB for a picture, 100 MB for a video |
| 422 | `ai_failed`: the AI declined; describe it differently |
| 429 | `too_many_requests` (120 a minute per person, 10 for AI), `ai_limit` (the day's or month's AI is used up) |
| 502, 503, 504 | `ai_failed`, `network_failed`, `network_off`, `reconnect`, `fetch_failed` |

AI calls take from a few seconds to a couple of minutes for a picture. Show progress and allow three minutes.
