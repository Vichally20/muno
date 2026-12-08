# Muno

Ticketing mobile app built with Expo and React Native in [`mobile/`](mobile/README.md).

## Prerequisites

- **Node.js** — a current LTS version (developed on Node 24)
- **Git**
- **Expo Go** on your phone ([App Store](https://apps.apple.com/app/expo-go/id982107779) or [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)), if you want to run the app on a physical device. Make sure your version supports **Expo SDK 58**.

## Setup & Installation

### 1. Get the code

```bash
git clone https://github.com/Vichally20/muno.git
cd muno/mobile
```

### 2. Install dependencies

```bash
npm ci
```

This installs the exact versions from `package-lock.json` (`npm install` works too).

### 3. Start the app

```bash
npx expo start
```

When the dev server starts:

- **In a browser:** press `w` to open at `http://localhost:8081`.
- **On a phone:** scan the QR code with Expo Go (on iPhone, you can use the Camera app). Your phone and computer must be on the same Wi-Fi network. If they aren't, or your network blocks local connections, use:
  ```bash
  npx expo start --tunnel
  ```

## Signing In & Test Data

There is no real backend yet—the app uses a mock API and stores data locally on the device:

- **Sign in:** Any valid-looking email and a password of 8+ characters signs in.
- **Declined card:** A card ending in `0002` is declined to show the payment-error path.
- **Wrong password error:** Typing `wrongpass` as the current password on **Change password** triggers the wrong-password error.
- **Reset data:** Everything is saved on the device. Go to **Settings → Delete account** to reset it.

## Things to Know

- Notifications, Face ID / fingerprint lock, haptics, and screen brightness only work on a phone, not in the browser.
- The calendar, maps, and email buttons open the phone's own apps.
- See [`mobile/README.md`](mobile/README.md) for the screen list and folder structure.

## Root Web Project

The repository root also holds a small React + Vite web project (the main app is in `mobile/`). To run it from the root folder:

```bash
npm install
npm run dev
```
