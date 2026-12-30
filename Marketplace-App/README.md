# Marketplace app

The Marketplace website, web app, phone layout and admin panel, made from the design "Marketplace web and mobile design".

Try it with sample data, stand-in networks and a sample AI (needs `../Marketplace-Api`, Docker and .NET):

    ./demo.sh                        # http://localhost:3000, this computer only
    HOST_IP=192.168.1.28 ./demo.sh   # also for others on the same network

There is no sign-in yet: everyone who opens it is the same user. Use sample data only.

- `src/routes.js`: every address, with its web screen and its phone screen
- `src/screens/`: P = website and web app, Q = phone, S = admin
- `src/parts/`: the menu, the phone's tab bar, icons, the posts' artwork
- `src/motion.js`, `src/parts/Num.vue`: rolling numbers (`<Num :v>`), filling bars and drawn graphs (`v-fill`), and the bottom bar's tap
- `src/store.js`: everything the screens show, kept in this browser and shared between its tabs
- `src/sync.js`: saves brands and posts to the API and brings back what is there
- `src/accounts.js`: the Accounts screens' data, from the API
- `src/parts/Stage.vue`: the design you edit directly. Select any text, picture, shape or background to move, resize, turn, recolour, rewrite or remove it, with the options beside it. What was changed about each piece is kept in the design's `e`, and `src/design.js` draws it (ids and groups are explained there)
- `src/editor.js`, `src/actions.js`: the post editor, and what can be done with a post
- `src/drafts.js`, `src/parts/Plan.vue`: drafts, and the box that schedules one (drafts page and calendar)
- `src/confirm.js`, `src/parts/Ask.vue`: the questions before logging out, posting, scheduling and leaving unsaved work (`leaving.ask`)
- `src/notices.js`, `src/parts/Bell.vue`: the bell on the home page
- `src/video.js`: the video editor; the film is made in the browser, without sound
- `src/script.js`, `src/film.js`: videos, reels and stories. The first writes the clips from a description (their words, order and length); the second moves the pieces of each clip. A clip is a design with `sc`, drawn by `src/design.js` like a post
- `src/parts/DesignTools.vue`: the options for what is selected on the `Stage`, for posts and for clips. `desk()` in `src/editor.js` is the work behind them
- `src/admin.js`: the admin area; its templates and locks reach the user's side
- `tools/from-design.py`: brings a changed screen in from the design. It overwrites that screen, and every screen has been worked on since, so use it only for a new one

## What is real and what is not yet

- On the API: accounts, brands (name, two colours, logo) and posts (draft, scheduled, posted).
- Only in this browser: a brand's font, third colour, phone and photos, a draft's planned day, team, comments and replies, videos, the admin area.
- Sample: sign-in and sign-up, invites, Insights numbers and comments.
- "Create" (designs, videos, reels, stories), "Rewrite", "Write it for me" and "Ask for a change" follow rules in the browser; the API's AI is not used by them yet.
