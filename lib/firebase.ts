"use client";
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};
export const firebaseConfigured = Object.values(config).every(Boolean);
// Firebase accepts initialization without contacting the network. Safe
// placeholders let the setup screen render instead of crashing during module
// evaluation when a fresh deployment has not received its environment yet.
const safeConfig = firebaseConfigured
  ? config
  : {
      apiKey: "missing-firebase-api-key",
      authDomain: "missing.firebaseapp.com",
      projectId: "missing-firebase-project",
      storageBucket: "missing.firebasestorage.app",
      messagingSenderId: "000000000000",
      appId: "1:000000000000:web:missing"
    };
const app = getApps().length ? getApp() : initializeApp(safeConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);
