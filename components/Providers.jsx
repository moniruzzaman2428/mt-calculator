'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, provider } from '../lib/firebase.js'
import { savePrefs, getPrefs } from '../lib/db.js'
import { T } from '../lib/i18n.js'
const Ctx = createContext(null); export const useApp = () => useContext(Ctx)
export default function Providers({ children }) {
  const [lang, setLang] = useState('en'), [theme, setTheme] = useState('light'), [user, setUser] = useState(null), [ready, setReady] = useState(false)
  useEffect(() => { setLang(localStorage.lang || 'en'); setTheme(localStorage.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')); setReady(true) }, [])
  useEffect(() => {
    if (!ready) return
    document.documentElement.classList.toggle('dark', theme === 'dark'); document.documentElement.lang = lang
    localStorage.theme = theme; localStorage.lang = lang
    if (user) savePrefs(user, { language: lang, theme }).catch(() => {})
  }, [theme, lang, ready, user])
  useEffect(() => auth ? onAuthStateChanged(auth, async u => { setUser(u); if (u) { try { const p = await getPrefs(u.uid); if (p.language) setLang(p.language); if (p.theme) setTheme(p.theme) } catch {} } }) : undefined, [])
  const t = T[lang]
  const login = () => auth ? signInWithPopup(auth, provider).catch(e => alert(e.message)) : alert(t.nofb)
  const logout = () => auth && signOut(auth)
  return <Ctx.Provider value={{ lang, setLang, theme, setTheme, user, login, logout, t }}>{children}</Ctx.Provider>
}
