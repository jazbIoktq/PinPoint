# PinPoint

A live location-sharing **app** for you and your friends — installs to the home screen on both iPhone and Android, opens full-screen like a real app (no browser bar), and works offline for the shell. No monthly cost, no app store — it runs on Firebase's free tier, which comfortably handles a group of 30.

Sign in with Google, and anyone else who's signed in can see your live location — with a toggle in settings to turn that off whenever you want. If your phone dies or loses signal, people still see your last known spot and exactly when it was recorded, so you're never just a marker that vanishes.

This is built as a **PWA (Progressive Web App)**. That's the practical way to get a real installable app on both iPhone and Android for free, without a Mac or an Apple Developer account ($99/yr), which native iOS apps require. Once deployed, opening the link and tapping "Add to Home Screen" installs it exactly like an App Store app — own icon, own window, no address bar. Android users additionally get a real one-tap "Install" prompt (built in — see `InstallPrompt.jsx`), and can optionally build an actual native `.apk` instead (steps below).

## How it works

- **Auth**: sign in with a real Google account (Firebase Auth). Your name and profile photo come from Google automatically.
- **Visibility**: everyone who has signed in can see everyone else — there's no group code anymore. This matches "just me and 30 friends" better than a corporate fleet-tracking model, but it does mean anyone with a Google account who gets the link can join and see the map. If you want an extra layer, keep the link private and treat it like sharing a house key.
- **Sharing toggle**: Settings → "Share my location". Turning it off immediately clears your stored location from the database — it's a real opt-out, not just a hidden marker.
- **Last known location**: your position and the exact time it was recorded are stored, not just broadcast live. If your phone dies, loses signal, or the app gets closed, friends still see exactly where you were and when — marked "last seen" instead of "live" once you disconnect.
- **Device badge**: a small icon on each person's pin and list entry shows whether they're on mobile or desktop, detected automatically from the browser.
- **Frontend**: React + Leaflet (OpenStreetMap tiles — free, no API key needed for the map itself).

Total cost: **$0/month** for a group this size. Firebase's free "Spark" plan gives you 100 simultaneous database connections and 1GB stored — you'll use a tiny fraction of that with 30 people pinging their location every 10-20 seconds.

---

## 1. Create your Firebase project (5 minutes)

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and click **Add project**. Name it `pinpoint` (or anything).
2. You can skip Google Analytics — not needed.
3. Once created, click the **web icon (`</>`)** to register a web app. Name it "PinPoint web". Skip hosting setup for now.
4. Copy the `firebaseConfig` object it shows you — you'll need these values in a minute.

### Enable Google sign-in
- In the left sidebar: **Build → Authentication → Get started**.
- Under **Sign-in method**, enable **Google**. Pick a support email when prompted.
- Under **Settings → Authorized domains**, this already includes `localhost` and your `*.firebaseapp.com` domain. Once you deploy (step 4), add that live domain here too (e.g. `pinpoint-yourname.vercel.app`), or Google sign-in will fail on the deployed version.

### Create the Realtime Database
- In the left sidebar: **Build → Realtime Database → Create database**.
- Choose a region close to you and your friends.
- Start in **locked mode** (we'll apply proper rules next).
- Once created, go to the **Rules** tab and paste in the contents of `database.rules.json` from this project, then **Publish**. This lets any signed-in user read everyone's location, but only write their own.

---

## 2. Configure the app


```bash
cp .env.example .env
```

Open `.env` and paste in the values from your Firebase config:

```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=pinpoint-xxxx.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://pinpoint-xxxx-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=pinpoint-xxxx
VITE_FIREBASE_STORAGE_BUCKET=pinpoint-xxxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

---

## 3. Run it locally

```bash
npm install
npm run dev
```

Open the printed `http://localhost:5173` URL. Allow location access when prompted. Open it again in a private/incognito window (or on your phone) with a different name and the same group code to see live sync working.

---

## 4. Deploy it for free (so friends can use it without you running anything)

Pick one — both are free for this scale:

### Option A: Vercel (simplest)
1. Push this folder to a GitHub repo.
2. Go to [vercel.com](https://vercel.com), **Add New Project**, import the repo.
3. Add the same environment variables from your `.env` in Vercel's project settings (Settings → Environment Variables).
4. Deploy. You'll get a URL like `pinpoint-yourname.vercel.app` — send that to friends.

### Option B: Firebase Hosting (keeps everything in one place)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # choose your existing project, public dir = dist, single-page app = yes
npm run build
firebase deploy
```

Once deployed, send friends the link once. They open it, and:

### Installing on iPhone
1. Open the link in **Safari** (must be Safari, not Chrome — iOS only allows installs from Safari).
2. Tap the **Share** icon (square with an arrow) → **Add to Home Screen** → **Add**.
3. A "PinPoint" icon appears on their home screen. Opening it launches full-screen, no browser bar, exactly like any other app.

### Installing on Android
1. Open the link in Chrome.
2. A banner pops up automatically (built into the app) with an **Install** button — one tap and it's added to the home screen and app drawer like any Play Store app.
3. If the banner doesn't appear, Chrome's menu (⋮) → **Add to Home screen** / **Install app** works too.

No App Store, no Play Store, no review process, no account needed on either side.

---

## 5. Optional: a real native Android APK

Since you're on Android, you can go one step further and build an actual `.apk` — a true native app, not a wrapped webpage — using Capacitor. This requires [Android Studio](https://developer.android.com/studio) (free) but no developer account, since you're installing directly on your own device rather than publishing to the Play Store.

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

This opens the project in Android Studio. From there: **Build → Build Bundle(s) / APK(s) → Build APK(s)**, then install the generated `.apk` on your phone directly (you'll need to allow "install from unknown sources" once). Sharing that APK file with Android friends works the same way — no store required.

iOS doesn't have an equivalent free path for a true native app (Apple requires a Mac + Xcode, and running it on a device longer than 7 days requires the $99/year developer account) — the PWA install above is the real answer for your iPhone friends, and it genuinely looks and feels like an app once installed.

---

## Notes on scale and privacy

- **30 people is well within Firebase's free tier.** You'd need roughly 100x this many concurrent users before hitting any limit.
- Every signed-in user can read every other user's entry under `users/` — that's what makes "anyone using the app can see your location" work — but the rules prevent anyone from writing to someone else's entry.
- There's no group code gate anymore, so treat the deployed link like a house key: anyone you send it to (or anyone who finds it) can sign in with their own Google account and appear on everyone's map. Don't post the link publicly.
- Turning "Share my location" off in settings clears your stored coordinates immediately — other users see you go from "live" to "not sharing" with no location shown, not just a frozen last position.
- If you leave sharing on and your phone just dies or loses signal, your last coordinates and timestamp stay in the database on purpose, so friends can see where you actually were — they'll see "last seen 12m ago" at your last known spot instead of nothing.

## Customizing

- Colors, fonts, and the map's look live in `src/styles.css`.
- Marker/pulse behavior and the device badge are in `src/components/MapView.jsx` and `src/deviceIcon.jsx`.
- To change how often location updates, adjust the `watchPosition` options in `src/App.jsx`.
- Device-type detection (mobile vs desktop) is a simple user-agent/pointer check in `detectDeviceType()` in `src/App.jsx` — adjust if you want tablets treated separately, for example.
