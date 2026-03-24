# Driver Delivery App

React Native app for delivery drivers with Firebase authentication, Firestore-backed delivery data, route optimization on a map, and FCM push notifications sent through a small Node backend.

## What The App Does

- Email/password registration and login for drivers
- Automatic driver profile creation in Firestore
- Automatic sample delivery seeding for a newly created driver
- Real-time delivery list from Firestore
- Pending deliveries shown before delivered ones
- Route screen with map, driver location, and optimized stop order
- Mark delivery as delivered from the route screen
- Push notifications with Firebase Cloud Messaging
- Foreground notifications displayed with Notifee
- Logout from the deliveries screen

## Main User Flow

1. Register a driver account or log in with an existing one
2. The app creates a `users/{uid}` driver document if needed
3. New drivers automatically get seeded sample deliveries
4. The deliveries screen subscribes to Firestore in real time
5. Tapping `Optimize Route` opens the route screen
6. Tapping `Mark Delivered` updates the delivery status in Firestore
7. The app then calls the backend notification API
8. The backend reads FCM tokens and sends push notifications

## Tech Stack

- React Native 0.84.1
- React Navigation
- React Hook Form + Yup
- Firebase Auth
- Cloud Firestore
- Firebase Cloud Messaging
- Notifee
- `firebase-admin` in a local/deployed Node backend

## Project Structure

- `src/navigation` - App navigation and auth-based screen switching
- `src/screens` - Login, register, deliveries, route, and phone verification screens
- `src/components` - Reusable UI like form inputs, delivery cards, and the map
- `src/services` - Auth, Firestore, delivery, notification, and API helpers
- `src/config/api.js` - Base URL for the notification backend
- `functions/index.js` - Node notification backend
- `functions/seedDelivery.js` - Manual helper to create a delivery from terminal

## Prerequisites

- Node.js `>= 22.11.0` for the React Native app
- Java 17+ and Android Studio for Android
- Xcode and CocoaPods for iOS
- A Firebase project
- Google Maps API key for Android maps

## Firebase Setup

Create a Firebase project and enable:

- Authentication
  - Email/Password
  - Phone, only if you plan to use the phone verification screen
- Cloud Firestore
- Cloud Messaging

Add your native Firebase config files:

- Android: `android/app/google-services.json`
- iOS: `ios/GoogleService-Info.plist`

This repo already expects React Native Firebase native setup.

## Firestore Data Model

### `users` collection

Each authenticated driver gets a document like:

```json
{
  "uid": "USER_UID",
  "email": "driver@example.com",
  "role": "driver",
  "phoneNumber": "",
  "isPhoneVerified": false,
  "fcmToken": "DEVICE_FCM_TOKEN",
  "createdAt": "server timestamp",
  "updatedAt": "server timestamp"
}
```

### `deliveries` collection

Example:

```json
{
  "orderId": "1001",
  "customerName": "Aarav Mehta",
  "address": "MG Road, Bengaluru",
  "status": "pending",
  "driverId": "USER_UID",
  "customerId": "OPTIONAL_CUSTOMER_UID",
  "priority": 1,
  "location": {
    "latitude": 12.9784,
    "longitude": 77.6408
  },
  "createdAt": "server timestamp",
  "updatedAt": "server timestamp"
}
```

Notes:

- `status` is currently expected to be `pending` or `delivered`
- Customer push notification requires either `customerFcmToken` on the delivery or a `users/{customerId}.fcmToken`
- Driver push notification uses `users/{driverId}.fcmToken`

## Android Setup

1. Open `android/app/src/main/AndroidManifest.xml`
2. Replace the Google Maps API key in:

```xml
<meta-data
  android:name="com.google.android.geo.API_KEY"
  android:value="YOUR_ANDROID_GOOGLE_MAPS_API_KEY" />
```

3. Make sure Android notification permission is granted on Android 13+

## iOS Setup

1. Install pods:

```bash
cd ios
pod install
cd ..
```

2. Enable push notifications and background modes in the Xcode target if you want full APNs delivery
3. Ensure your Apple/Firebase push configuration is complete

## Install And Run

### App

Install dependencies:

```bash
yarn
```

Start Metro:

```bash
yarn start
```

Run Android:

```bash
yarn android
```

Run iOS:

```bash
yarn ios
```

## Notification Backend

The app no longer depends on paid Firebase Cloud Functions triggers for delivery-complete notifications. Instead, it calls a normal HTTP API.

Why this was done:

- A Firestore trigger only runs when deployed as a real Cloud Function in Google's cloud
- A local Node server cannot behave like a Firestore-triggered Cloud Function for live production Firestore changes
- If you want notification logic to respond automatically to Firestore document updates without the app calling an API, you must deploy that trigger
- Because the goal here was to avoid the paid Cloud Functions path, this project uses a free HTTP backend that the app calls directly after marking a delivery as delivered

Backend location:

- `functions/index.js`

Start it locally:

```bash
cd functions
npm install
npm start
```

Default local port:

- `3001`

Notification endpoint:

- `POST /api/notifications/delivery-complete`

Request body:

```json
{
  "deliveryId": "FIRESTORE_DELIVERY_DOC_ID"
}
```

Auth:

- The app sends the current Firebase ID token in the `Authorization: Bearer <token>` header
- The backend verifies that the authenticated user is the driver assigned to the delivery

Important:

- `functions/serviceAccountKey.json` is required by the backend
- Get this file from the Firbase -> Project Settings -> Service Accounts -> Generate New Private Key
- Rename to the serviceAccountKey.json file
- Keep this file private and never ship it inside the mobile app
- For production, prefer environment-based credentials instead of committing a service account file

## Backend URL Configuration

The mobile app calls the backend using `src/config/api.js`.

Current defaults:

- iOS simulator: `http://localhost:3001`
- Android emulator: `http://10.0.2.2:3001`

If you test on a physical device, change `src/config/api.js` to your computer's LAN IP, for example:

```js
export const NOTIFICATION_API_BASE_URL = 'http://192.168.1.10:3001';
```

Also ensure:

- the phone and backend machine are on the same network
- your firewall allows the port
- Android cleartext HTTP is allowed for local development

## Push Notification Flow

1. App requests notification permission
2. App gets the device FCM token
3. App stores the token in `users/{uid}.fcmToken`
4. App listens for token refresh and updates Firestore
5. When a driver marks a delivery as delivered, the app:
   - updates Firestore
   - calls the notification API
6. The backend fetches delivery data and target FCM tokens
7. The backend sends push notifications through Firebase Admin SDK
8. Foreground notifications are displayed by Notifee

## Manual Testing Checklist

### 1. Registration

1. Open the app
2. Tap `Register`
3. Enter a valid email and password
4. Submit the form
5. Confirm you land on the deliveries flow

Expected result:

- user is created in Firebase Auth
- `users/{uid}` is created in Firestore
- sample deliveries are added for that driver if none exist

### 2. Login

1. Log out if already signed in
2. Log in with a valid driver account

Expected result:

- successful login toast
- deliveries screen opens

### 3. Deliveries Screen

Expected result:

- pending deliveries appear before delivered deliveries
- `Optimize Route` button appears only if there is at least one pending delivery
- delivery updates from Firestore appear live

### 4. Route Screen

1. Tap `Optimize Route`
2. Grant location permission if prompted

Expected result:

- map opens
- current location marker is shown
- pending deliveries are shown as ordered stops
- a polyline connects current location and stops

### 5. Mark Delivery As Delivered

1. Tap `Mark Delivered` on a pending stop

Expected result:

- delivery status changes to `delivered`
- item moves below pending deliveries on the deliveries screen
- notification API is called

### 6. Foreground Notification Test

1. Keep the app open in foreground on the target device
2. Ensure the target user has a valid `fcmToken` in Firestore
3. Mark a delivery as delivered, or trigger notification through the backend

Expected result:

- a local foreground notification is displayed via Notifee

### 7. Manual Delivery Seed Test

You can create a test delivery from terminal:

```bash
cd functions
node seedDelivery.js DRIVER_UID
```

Expected result:

- a new pending delivery is added to Firestore for that driver

## Validation Rules In The App

- Login requires a valid email and password of at least 6 characters
- Registration requires:
  - valid email
  - password of at least 6 characters
  - matching confirm password

## Available Scripts

Root:

- `yarn start` - start Metro
- `yarn android` - run Android app
- `yarn ios` - run iOS app
- `yarn lint` - run ESLint
- `yarn test` - run Jest

Backend:

- `cd functions && npm start` - run notification backend
- `cd functions && npm run seed:delivery` - create a sample delivery

## Known Notes

- The phone verification screen exists, but the main auth flow currently uses email/password screens
- Route optimization uses a simple nearest-neighbor approach and does not use road traffic data
- The map currently draws straight polylines between points, not turn-by-turn road routes
- The backend reads `serviceAccountKey.json`; that is okay for local development but should be replaced with safer deployment credentials for production
- `functions/seedDelivery.js` only creates Firestore data; it does not directly send notifications
- If you used a Firestore-triggered Cloud Function instead, that trigger would need to be deployed to Google Cloud to respond to real Firestore changes

## Recommended Verification Commands

From the project root:

```bash
yarn lint
yarn test
```

From the backend folder:

```bash
node --check index.js
```

### Foreground notifications do not appear

Check:

- notification permission is granted
- app token exists in Firestore
- backend is running
- `src/config/api.js` points to the correct backend URL
- Firebase project and FCM setup are correct

### Backend call fails on physical device

Check:

- `NOTIFICATION_API_BASE_URL` uses your LAN IP, not `localhost`
- device and backend are on the same Wi-Fi network
- firewall is not blocking port `3001`

### Map does not show correctly

Check:

- location permission is granted
- Android Google Maps API key is valid
