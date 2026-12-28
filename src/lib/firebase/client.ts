'use client';

import { initializeApp, getApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, type Auth } from 'firebase/auth';
import {
  getFirestore,
  connectFirestoreEmulator,
  type Firestore,
} from 'firebase/firestore';
import {
  getStorage,
  connectStorageEmulator,
  type FirebaseStorage,
} from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'demo-saif-canada-auto-api-key',
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    'demo-saif-canada-auto.firebaseapp.com',
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'demo-saif-canada-auto',
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    'demo-saif-canada-auto.firebasestorage.app',
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    '1:000000000000:web:demo-saif-canada-auto',
};

const USE_EMULATORS =
  process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === 'true';

declare global {
  var __saifFirebaseEmulatorsConnected: boolean | undefined;
}

let cachedApp: FirebaseApp | undefined;
let cachedAuth: Auth | undefined;
let cachedDb: Firestore | undefined;
let cachedStorage: FirebaseStorage | undefined;

export function getFirebaseClientApp(): FirebaseApp {
  if (!cachedApp) {
    cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  return cachedApp;
}

export function getFirebaseClientServices(): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
} {
  const app = getFirebaseClientApp();

  if (!cachedAuth) cachedAuth = getAuth(app);
  if (!cachedDb) cachedDb = getFirestore(app);
  if (!cachedStorage) cachedStorage = getStorage(app);

  if (
    USE_EMULATORS &&
    typeof window !== 'undefined' &&
    !globalThis.__saifFirebaseEmulatorsConnected
  ) {
    connectAuthEmulator(cachedAuth, 'http://127.0.0.1:9099', {
      disableWarnings: true,
    });
    connectFirestoreEmulator(cachedDb, '127.0.0.1', 8080);
    connectStorageEmulator(cachedStorage, '127.0.0.1', 9199);
    globalThis.__saifFirebaseEmulatorsConnected = true;
  }

  return {
    app,
    auth: cachedAuth,
    db: cachedDb,
    storage: cachedStorage,
  };
}
