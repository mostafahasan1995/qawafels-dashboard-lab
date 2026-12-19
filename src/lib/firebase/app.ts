import { getApp, getApps, initializeApp } from "firebase/app";
import type { FirebaseOptions } from "firebase/app";

// Firebase config - same as mazadat project
const firebaseConfig: FirebaseOptions = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    "AIzaSyCf6iGsQ9qkhbuEcKUGmgjipdWu9cwNuyc",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    "ataya-b42e1.firebaseapp.com",
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID || "ataya-b42e1",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    "ataya-b42e1.firebasestorage.app",
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    "502296673521",
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    "1:502296673521:web:6158edfb7e67bf750d3d50",
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
