'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Trash2, Star } from 'lucide-react'
import { useApp } from '../../components/Providers.jsx'
import { listCalcs, delCalc, setBm } from '../../lib/db.js'
export default function History() {
  const { user, login, t } = useApp(), [items, setItems] = useState(null), [err, setErr] = useState('')
  const load = () => user && listCalcs(user.uid).then(setItems).catch(e => setErr(e.message))
  useEffect(() => { load() }, [user])
  return <div><h1 className="mb-4 text-2xl font-bold">{t.hist}</h1>
    {!user ? <button className="btn-primary" onClick={login}>{t.login}</button> : null}
    {err && <p role="alert" className="text-red-600">{err}</p>}
    {user && items && !items.length && <p className="text-slate-500">{t.noHist}</p>}
    <ul className="space-y-3">{(items || []).map(i => <li key={i.id} className="card p-5">
      <div className="flex items-start justify-between gap-3"><div><div className="font-semibold">{i.title}</div><pre className="mt-1 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{i.result}</pre></div>
        <div className="flex gap-2"><button aria-label={t.bm} className="btn" onClick={async () => { await setBm(user.uid, i.id, !i.isBookmarked); load() }}><Star className={`h-4 w-4 ${i.isBookmarked ? 'fill-accent text-accent' : ''}`} /></button>
          <Link className="btn" href={`/${i.calculator}/?v=${encodeURIComponent(JSON.stringify(i.inputs))}`}>{t.open}</Link>
          <button aria-label={t.del} className="btn" onClick={async () => { await delCalc(user.uid, i.id); load() }}><Trash2 className="h-4 w-4" /></button></div></div></li>)}</ul></div>
}
