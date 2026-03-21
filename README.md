# 🐄 MooCode

> Encrypted messaging where text becomes cow sounds. Like Morse code, but udderly better.

## What is MooCode?

MooCode converts your text messages into "moo" sequences before sending them. To the outside world, it's just a bunch of cow sounds. Only fellow MooCode users can decode the message!

## MooCode Alphabet

Like Morse code, MooCode uses two types of moo:
- `m` = short moo 🐄 (like a dot)
- `M` = long moo 🐮 (like a dash)

Letters are separated by ` | ` and words by ` ~ `.

Example: `HELLO` = `m m m m | m | m M m m | m M m m | M M M`

## Features

- 🔐 **Encode** — Type text, get moo sequence
- 🔓 **Decode** — Paste moo sequence, get text
- 💬 **Chat** — Real-time encrypted moo messaging with contacts
- 🔊 **Audio** — Actually hear the cow sounds play back

## Tech Stack

- React Native + Expo ~51
- Firebase (Auth + Firestore)
- expo-av for audio
- Custom moo encoding algorithm

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Firebase

Edit `src/lib/firebase.ts` and replace the placeholder values:

```ts
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY_HERE',           // ← replace
  authDomain: 'YOUR_PROJECT.firebaseapp.com',  // ← replace
  projectId: 'YOUR_PROJECT_ID',         // ← replace
  storageBucket: 'YOUR_PROJECT.appspot.com',   // ← replace
  messagingSenderId: 'YOUR_SENDER_ID',  // ← replace
  appId: 'YOUR_APP_ID',                 // ← replace
};
```

Get these from: [Firebase Console](https://console.firebase.google.com) → Your Project → Project Settings → Your Apps → Web

### 3. Firebase Setup (one-time)

In Firebase Console:
1. Enable **Email/Password** authentication
2. Create a **Firestore** database
3. Set Firestore rules (for development):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 4. Run

```bash
npx expo start
```

## Project Structure

```
moocode/
├── app/              # Expo Router entry points
│   ├── _layout.tsx
│   └── index.tsx
├── src/
│   ├── lib/
│   │   ├── mooAlphabet.ts    # Core encoding/decoding algorithm
│   │   ├── firebase.ts       # Firebase config (⚠️ needs your keys)
│   │   └── audioPlayer.ts    # expo-av sound playback
│   ├── screens/
│   │   ├── AuthScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── ChatListScreen.tsx
│   │   ├── ChatRoomScreen.tsx
│   │   ├── EncodeScreen.tsx
│   │   └── DecodeScreen.tsx
│   ├── context/
│   │   └── AuthContext.tsx   # Firebase Auth state
│   ├── navigation/
│   │   └── AppNavigator.tsx  # Tab-based navigation
│   └── theme/
│       └── colors.ts         # Dark "barn" theme
└── assets/           # App icons
```

## Business Model

### 🆓 Freemium + Viral Loop

**Free tier:**
- Encode / decode unlimited messages
- Chat with up to 3 contacts
- Standard moo sounds

**MooPro ($2.99/month):**
- Unlimited contacts & chats
- Premium cow sound packs (Holstein, Longhorn, Vaca Loca 🐄)
- Custom moo themes
- Exclusive sticker packs
- No ads

**The viral loop is built in:**
Anyone can *receive* a moo message via WhatsApp or Telegram — but they need the app to decode it. Every shared message is a free acquisition channel.

---

### 🏢 B2B / Niche Opportunities

- **Couples & families** — their own private "moo language"
- **Escape rooms** — license the moo engine for in-game puzzles
- **Team fun** — internal messages your boss can't read 😂

---

### 🔌 MooCode API (Developer Tier)

License the moo encoding protocol to developers and game studios:
- SDK for iOS, Android, Web
- $19/month per app integration
- Perfect for escape rooms, ARGs, games with hidden message mechanics

---

## What's Next (Nova's to-do)

- [ ] Better cow emoji/icon assets
- [ ] Animated moo playback indicator  
- [ ] Contact management screen
- [ ] Push notifications for new moos
- [ ] Message read receipts
- [ ] Group moo chats

---

Built with love by Dante 🐄 (and some help from the herd)
