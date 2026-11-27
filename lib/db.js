import { collection, addDoc, getDocs, deleteDoc, updateDoc, doc, query, orderBy, limit, serverTimestamp, setDoc, getDoc } from 'firebase/firestore'
import { db } from './firebase.js'
const col = uid => collection(db, 'users', uid, 'calculations')
export const saveCalc = (uid, d) => addDoc(col(uid), { ...d, createdAt: serverTimestamp() })
export const listCalcs = async uid => (await getDocs(query(col(uid), orderBy('createdAt', 'desc'), limit(50)))).docs.map(d => ({ id: d.id, ...d.data() }))
export const delCalc = (uid, id) => deleteDoc(doc(db, 'users', uid, 'calculations', id))
export const setBm = (uid, id, v) => updateDoc(doc(db, 'users', uid, 'calculations', id), { isBookmarked: v })
export const savePrefs = (u, p) => setDoc(doc(db, 'users', u.uid), { name: u.displayName || '', email: u.email || '', photoURL: u.photoURL || '', ...p }, { merge: true })
export const getPrefs = async uid => (await getDoc(doc(db, 'users', uid))).data() || {}
