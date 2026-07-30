# Swipe Mobile

Expo React Native app for swipe-based job discovery. Features card swipe animations, AI resume parsing, and real-time job feed.

## Tech Stack

- React Native 0.83 + Expo 55
- React 19 + Reanimated 4 + Gesture Handler 2
- TanStack Query v5 (server state)
- Zustand (client state)
- React Native Paper (UI components)
- FlashList (performant lists)
- SecureStore (JWT storage)

## Getting Started

```bash
cp .env.example .env
# Edit .env with your Google OAuth client ID

npm install
npx expo start            # Start Expo dev server
npx expo start --ios      # iOS simulator
npx expo start --android  # Android emulator
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | For Google Auth | Google OAuth web client ID (same as backend GOOGLE_CLIENT_ID) |
| `EXPO_PUBLIC_API_URL` | No | API base URL override |

If `EXPO_PUBLIC_API_URL` is not set, the app auto-detects:
- Android emulator: `http://10.0.2.2:4000`
- iOS simulator: `http://localhost:4000`
- Physical device: Uses a Ngrok tunnel URL by default

## Project Structure

```
src/
├── api.js                Fetch wrapper with JWT, error handling, base URL resolution
├── screens/
│   ├── LoginScreen.js    Google OAuth, Phone OTP, Dev bypass
│   ├── OnboardingScreen.js AI resume upload/parse, manual profile editing
│   ├── SwipeScreen.js   Job card deck with swipe gestures
│   └── ProfileScreen.js Profile editing + strength score
├── components/
│   ├── SwipeCard.js      Animated card with pan gesture, like/nope stamps
│   └── SwipeDeck.js      Stack of 3 cards, swipe handler orchestration
├── hooks/
│   ├── useAuth.js        Google/OTP/dev mutations, auth state
│   ├── useProfile.js     Resume parsing, profile save mutations
│   └── useSwipeEngine.js Job feed query, swipe mutation, optimistic updates
├── services/
│   ├── authService.js    /auth/login, /send-otp, /verify-otp, /dev-login
│   ├── swipeService.js   /jobs/feed, /swipe
│   └── profileService.js /profile CRUD, /profile/parse
├── stores/
│   ├── authStore.js      Zustand: JWT token, profile status, API base URL
│   └── onboardingStore.js Zustand: multi-step form state
├── constants/
│   └── theme.js          Colors, typography, spacing, radius tokens
└── navigation/
    ├── linking.js         Deep linking config
    └── types.ts           TypeScript param list types
```

## Auth Flow

1. **Login Screen** - Google OAuth, phone OTP (test: `123456`), or dev bypass
2. **JWT stored** in SecureStore, injected via `api.js` `Authorization: Bearer` header
3. **Onboarding** - Upload PDF/paste text, AI parses via Gemini, review/edit fields, save
4. **Main App** - SwipeScreen (Discover tab) + ProfileScreen (Profile tab)

## Swipe Card Animation

Cards use `react-native-gesture-handler` `Pan` gesture + `react-native-reanimated` shared values:

- `translateX` / `translateY` track finger position
- `withTiming` animates off-screen on threshold exceed (120px)
- `withSpring` snaps back below threshold
- Rotation interpolated from translation (-15deg to +15deg)
- Stack effect: cards 2-3 positioned below with decreasing scale
- "APPLY" / "PASS" stamps fade in using `interpolate` on translation
