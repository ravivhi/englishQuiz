# English Quiz for Android

A small native app (`MainActivity.java`) that shows the game in a WebView. The game's files are copied into
the app at build time from the repo's top folder (`index.html`, `images/`, `wordbank/`, …), and served under
`https://ravivh.com/englishQuiz/` from inside the app. Nothing is loaded from the website and Chrome is not
needed, so parents don't have to approve the site in Chrome. Firebase (names, friends, duels) still uses the network.

- Speech: `assets/bridge/eq-start.js` rebuilds `speechSynthesis` on top of Android's text-to-speech engine.
- A game change reaches the app only with a new app release (bump `versionCode` in `app/build.gradle`).

## The one-time move from the old app (1.0.0.2, a Chrome TWA)

The old app kept its progress in Chrome. On the first start after the update, the app opens
`ravivh.com/englishQuiz/?move=<secret>` once in Chrome. The page uploads the progress and the Firebase sign-in to
`moves/<secret>` and sends the player back with `englishquiz://moved`. The app then downloads it, deletes it, and
writes it into the WebView before the game starts. Fresh installs skip this step. It needs the `moves` rule from
`../firestore.rules` to be live in Firebase.

## Build

```
JAVA_HOME=~/.jdks/corretto-17.0.16 ./gradlew bundleRelease   # app/build/outputs/bundle/release/app-release.aab
```

It is signed with `~/signing-keys/englishQuiz` (see the README there). `local.properties` needs `sdk.dir`.

## Updates (from 2.1.0)

When the app opens and Google Play has a newer version, Play shows its own "update available" window (at most once
a day). The update downloads while the game goes on; when it is ready the app asks "גרסה חדשה מוכנה – להפעיל עכשיו?"
and restarts with it. Play takes a few hours after publishing before it offers the new version. This only works for
the app installed from Play (not a test build installed by hand).
