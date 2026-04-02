# Civix Web Migration

This repository has been migrated from an Expo/React Native mobile app to a React web application.

## Tech Stack Decision

- From: Expo + React Native + Expo Router + NativeWind + react-native-appwrite
- To: React 18 + Vite + React Router + Appwrite Web SDK + CSS

Reasoning:
- Existing app logic is already React-based, so React web is the closest low-risk migration.
- Vite gives minimal, production-ready build tooling without adding unnecessary framework overhead.
- React Router maps cleanly to the previous Expo Router routes.
- Appwrite Web SDK directly replaces react-native-appwrite for browser runtime.

## Before vs After Structure

### Before

- app/
- components/
- constants/
- context/
- lib/
- app.json
- babel.config.js
- eas.json
- tailwind.config.js

### After

- src/
  - components/
  - constants/
  - context/
  - lib/
  - pages/
  - App.jsx
  - main.jsx
  - styles.css
- index.html
- package.json

## Key Conversions

- Navigation:
  - expo-router -> react-router-dom routes in src/App.jsx
- UI primitives:
  - react-native components -> semantic HTML in src/components and src/pages
- Mobile file picker:
  - expo-document-picker -> input type="file"
- Video playback:
  - expo-av Video -> HTML video tag
- Alerts:
  - Alert.alert -> window.alert
- Appwrite SDK:
  - react-native-appwrite -> appwrite in src/lib/appwrite.js
- Loading and state:
  - preserved via src/context/GlobalProvider.jsx and src/lib/useAppwrite.js

## Run Commands

1. Install dependencies

```bash
npm install
```

2. Start development server

```bash
npm run dev
```

3. Build for production

```bash
npm run build
```

4. Preview production build

```bash
npm run preview
```

## Appwrite Connection Fix

The project ID error is caused by the Appwrite client sending an invalid or inactive `X-Appwrite-Project` header. This repo now reads Appwrite values from Vite environment variables in [src/lib/appwrite.js](src/lib/appwrite.js).

Example `.env.local`:

```bash
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_active_project_id
VITE_APPWRITE_DATABASE_ID=your_database_id
VITE_APPWRITE_USER_COLLECTION_ID=your_user_collection_id
VITE_APPWRITE_VIDEO_COLLECTION_ID=your_video_collection_id
VITE_APPWRITE_STORAGE_ID=your_storage_id
VITE_APPWRITE_PROJECT_COLLECTION_ID=your_project_collection_id
```

Common mistakes:

- Using a deleted or disabled Appwrite project ID.
- Pointing to the wrong endpoint for the project region or deployment.
- Changing `.env.local` but not restarting Vite.
- Forgetting that Vite only exposes variables prefixed with `VITE_`.

Validation step:

1. Restart the dev server.
2. Open the browser devtools console.
3. Run a test call through the imported client or through the app session flow.
4. If the header is correct, Appwrite will stop returning the project-not-found error and will return an auth or permission response instead.

## Notes

- Migration keeps existing feature scope only: welcome/auth/project/home/search/create/profile/trans.
- All Expo/React Native specific files and configs have been removed.
