import { initializeApp, getApps } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getAnalytics, isSupported } from 'firebase/analytics'
const cfg = { apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET, messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID, measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID }
const ok = !!cfg.apiKey && !!cfg.projectId
const app = ok ? (getApps()[0] || initializeApp(cfg)) : null
export const auth = app ? getAuth(app) : null
export const db = app ? getFirestore(app) : null
export const provider = new GoogleAuthProvider()
if (app && cfg.measurementId && typeof window !== 'undefined') isSupported().then(s => s && getAnalytics(app)).catch(() => {})
