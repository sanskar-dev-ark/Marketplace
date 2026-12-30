# Marketplace app

The Marketplace website, web app, phone layout and admin panel, made from the design "Marketplace web and mobile design".

Try it with sample data, stand-in networks and a sample AI (needs `../Marketplace-Api`, Docker and .NET):

    ./demo.sh                        # http://localhost:3000, this computer only
    HOST_IP=192.168.1.28 ./demo.sh   # also for others on the same network

There is no sign-in yet: everyone who opens it is the same user. Use sample data only.

- `src/routes.js`: every address, with its web screen and its phone screen
- `src/screens/`: P = website and web app, Q = phone, S = admin, T = admin on a phone
- `src/parts/`: the menu, the phone's tab bar, icons, the posts' artwork
- `src/parts/TabBar.vue`, `src/parts/SideTabs.vue`: the phone's bottom bar, and the same places standing up in the web's sidebar. Both read them from `src/travel.js`
- `src/motion.js`, `src/parts/Num.vue`: rolling numbers (`<Num :v>`), filling bars and drawn graphs (`v-fill`), and the bottom bar's tap
- `src/store.js`: everything the screens show, kept in this browser and shared between its tabs
- `src/sync.js`: saves brands and posts to the API and brings back what is there
- `src/accounts.js`, `src/parts/AccountList.vue`: the social accounts. A brand can use several on one network; the API posts to one per network, and the others are samples or wait. A post keeps the accounts it goes to in `to`
- `src/plans.js`: what a plan allows and how much is used. `room('posts')` asks before anything that counts
- `src/entry.js`, `src/apps.js`: coming in from a partner app (`/open?app=diary&code=sample`, also `expired` and `new`), the paused page, which role may open which page, and the partner apps with their keys
- `can()` in `src/store.js`: what each role may do. What it may not do is hidden by the last rules of `src/ui.css`
- `src/parts/Stage.vue`: the design you edit directly. Select any text, picture, shape or background to move, resize, turn, recolour, rewrite or remove it, with the options beside it. What was changed about each piece is kept in the design's `e`, and `src/design.js` draws it (ids and groups are explained there)
- `src/editor.js`, `src/actions.js`: the post editor, and what can be done with a post
- `src/drafts.js`, `src/parts/Plan.vue`: drafts, and the box that schedules one (drafts page and calendar)
- `src/confirm.js`, `src/parts/Ask.vue`: the questions before logging out, posting, scheduling and leaving unsaved work (`leaving.ask`)
- `src/notices.js`, `src/parts/Bell.vue`: the bell on the home page
- `src/video.js`: the video editor; the film is made in the browser, without sound
- `src/script.js`, `src/film.js`: videos, reels and stories. The first writes the clips from a description (their words, order and length); the second moves the pieces of each clip. A clip is a design with `sc`, drawn by `src/design.js` like a post
- `src/parts/DesignTools.vue`: the options for what is selected on the `Stage`, for posts and for clips. `desk()` in `src/editor.js` is the work behind them
- `src/library.js`, `src/overview.js`, `src/browse.js`: the admin's templates and audiences, kept on the API. Published templates come first in the user's "Create"
- `src/maker.js`, `src/parts/KitStage.vue`, `src/parts/KitTools.vue`: designing a template with the API's AI or by hand (`/admin/new`, `/admin/template`)
- `src/sheet.js`: draws the API's templates in the browser, by the same rules as `Designs/Renderer.cs` there. Change both together
- `src/admin.js`: the admin's sample users, plans, partner apps, brands and company, and the templates that are built into the app
- `tools/from-design.py`: brings a changed screen in from the design. It overwrites that screen, and every screen has been worked on since, so use it only for a new one

## What is real and what is not yet

- On the API: accounts, brands (name, two colours, logo), posts (draft, scheduled, posted), and the admin's templates, audiences and AI designs.
- Only in this browser: a brand's font, third colour, phone and photos, a draft's planned day, team, comments and replies, videos, the roles in the team, and the admin's users, plans, limits, partner apps, keys, brands and company settings (the API has no calls for them).
- Sample: sign-in and sign-up, coming in from a partner app, plans and upgrades (no payment), extra social accounts, invites, Insights numbers and comments. Insights are per network, not per account.
- What a role may not do is only hidden here. The API must check roles, plans, blocked users and blocked apps itself before this is used for real.
- "Create" (designs, videos, reels, stories), "Rewrite", "Write it for me" and "Ask for a change" follow rules in the browser; the API's AI is not used by them yet.
