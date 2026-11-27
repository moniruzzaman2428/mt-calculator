'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Search, Moon, Sun, History, LogIn, LogOut } from 'lucide-react'
import { useApp } from './Providers.jsx'
import { CALCS } from '../lib/calculators.js'
export default function Header() {
  const { lang, setLang, theme, setTheme, user, login, logout, t } = useApp(), [q, setQ] = useState('')
  const hits = q.trim() ? CALCS.filter(c => (c.en + c.bn + c.slug).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : []
  return <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-700/80 dark:bg-ink/80">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
      <Link href="/" className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-indigo-600 text-sm font-extrabold text-white shadow">MT</span><span className="text-lg font-bold tracking-tight">MT Calculator</span></Link>
      <div className="relative order-last w-full sm:order-none sm:ml-4 sm:w-auto sm:flex-1 sm:max-w-md">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <input aria-label={t.search} className="inp pl-10" placeholder={t.search} value={q} onChange={e => setQ(e.target.value)} />
        {q.trim() && <ul className="card absolute z-30 mt-2 w-full overflow-hidden">{hits.length ? hits.map(c => <li key={c.slug}><Link href={`/${c.slug}/`} onClick={() => setQ('')} className="block px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700">{lang === 'bn' ? c.bn : c.en}</Link></li>) : <li className="px-4 py-2.5 text-slate-500">{t.none}</li>}</ul>}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <button className="btn" onClick={() => setLang(lang === 'en' ? 'bn' : 'en')} aria-label="Language">{lang === 'en' ? 'বাংলা' : 'EN'}</button>
        <button className="btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Theme">{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
        <Link href="/history/" className="btn"><History className="h-4 w-4" /><span className="hidden md:inline">{t.hist}</span></Link>
        {user ? <button className="btn" onClick={logout}>{user.photoURL ? <img src={user.photoURL} alt="" className="h-5 w-5 rounded-full" referrerPolicy="no-referrer" /> : <LogOut className="h-4 w-4" />}<span className="hidden md:inline">{t.logout}</span></button> : <button className="btn-primary !py-2 text-sm" onClick={login}><LogIn className="h-4 w-4" /><span className="hidden md:inline">{t.login}</span></button>}
      </div></div></header>
}
