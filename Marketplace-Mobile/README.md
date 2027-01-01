# Marketplace for iPhone and Android

The phone view of Marketplace as a Flutter app. It uses the same server as the web app.

## Run it

Start the web app and its backend first (`demo.sh` in the Marketplace-App folder), then:

```
flutter run
```

The app talks to `http://localhost:3000`, which works in the iPhone simulator. Another server:

```
flutter run --dart-define=SERVER=https://app.example.com
```

For an Android emulator, run `adb reverse tcp:3000 tcp:3000` first.

The API key never belongs in this app. The server swaps it for a token that lasts an hour (`POST /token`), and that is all the app gets.

## Where things are

- `lib/theme.dart`: colours, letters and movements
- `lib/nav.dart`: the tabs, the pages over them and the bar at the bottom
- `lib/data`: what the app knows. `store.dart` keeps it on the phone, `sync.dart` saves it to the server
- `lib/design`: draws the posts, on screen and as the picture that is sent
- `lib/parts`: buttons, cards, chart and the other pieces the pages share
- `lib/screens`: the pages

## Check it

```
flutter analyze
flutter test
```

The tests open every page at three screen sizes, also with large letters.
