# MT Calculator (Next.js)

Free all-in-one calculator: Next.js 14 (static export), Tailwind CSS, Firebase Auth + Firestore, math.js.

## Setup
```bash
npm install
cp .env.example .env.local   # fill in Firebase web config + NEXT_PUBLIC_SITE_URL
npm run dev                  # http://localhost:3000
npm test                     # formula tests (26 groups)
npm run build                # static site in ./out
```

## Firebase
1. Create a project at console.firebase.google.com, add a Web app, copy the config into `.env.local`.
2. Authentication → Sign-in method → enable Google.
3. Firestore Database → create (production mode).
4. `npm i -g firebase-tools && firebase login && firebase init` (use existing `firebase.json`, project of your choice).
5. `firebase deploy --only firestore:rules` then `npm run deploy`.
Without the env values the calculators work; sign-in, history and bookmarks show a "not configured" message.

## Notes
- Currency uses live rates from open.er-api.com (no key). Gold/silver uses the price per vori you enter.
- PDF export is Latin text only (Bengali font is not embedded). Excel export has no such limit.
- Not included: Cloud Functions, voice commands, OCR, PWA/offline, blog.
