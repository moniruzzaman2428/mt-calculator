'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Copy, Save, Star, Share2, FileText, Table, Delete, RotateCcw, ArrowLeftRight, Plus, X } from 'lucide-react'
import { bySlug, toText, CALCS } from '../lib/calculators.js'
import { useApp } from './Providers.jsx'
import { saveCalc } from '../lib/db.js'
const PAD = [['C', '(', ')', '⌫'], ['7', '8', '9', '/'], ['4', '5', '6', '*'], ['1', '2', '3', '-'], ['0', '.', '^', '+']]
const SCI = ['sin(', 'cos(', 'tan(', 'log(', 'sqrt(', 'pi', 'e', '!']
const GR = ['A+', 'A', 'A-', 'B', 'C', 'D', 'F']
const nf = (s, lang) => /^-?\d+(\.\d+)?$/.test(s) ? new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 4 }).format(Number(s)) : s
function Keypad({ sci, onKey }) {
  return <div className="space-y-2">
    {sci && <div className="grid grid-cols-4 gap-2">{SCI.map(k => <button type="button" key={k} className="key !py-2 text-sm text-primary dark:text-blue-300" onClick={() => onKey(k)}>{k}</button>)}</div>}
    <div className="grid grid-cols-4 gap-2">{PAD.flat().map(k => <button type="button" key={k} aria-label={k} className={`key ${'/*-+^'.includes(k) ? 'text-primary dark:text-blue-300' : ''} ${k === 'C' ? 'text-red-500' : ''}`} onClick={() => onKey(k)}>{k === '⌫' ? <Delete className="mx-auto h-5 w-5" /> : k === '*' ? '×' : k === '/' ? '÷' : k}</button>)}</div></div>
}
function Rows({ gpa, value, onChange, lang }) {
  const rows = value.split('\n').filter(l => l.trim()).map(l => l.split(',').map(x => x.trim()))
  const set = r => onChange(r.map(x => x.join(',')).join('\n'))
  const upd = (i, j, x) => set(rows.map((r, k) => k === i ? Object.assign([r[0] ?? '', r[1] ?? ''], { [j]: x }) : r))
  const bn = lang === 'bn'
  return <div className="space-y-2">{rows.map((r, i) => <div key={i} className="flex items-center gap-2">
    <span className="w-6 text-center text-sm text-slate-400">{i + 1}</span>
    {gpa ? <select aria-label="Grade" className="inp" value={r[0]} onChange={e => upd(i, 0, e.target.value)}>{GR.map(g => <option key={g}>{g}</option>)}</select>
      : <input aria-label="GPA" className="inp" inputMode="decimal" placeholder={bn ? 'জিপিএ (০–৫)' : 'GPA (0–5)'} value={r[0] ?? ''} onChange={e => upd(i, 0, e.target.value)} />}
    <input aria-label="Credit" className="inp" inputMode="decimal" placeholder={bn ? 'ক্রেডিট' : 'Credits'} value={r[1] ?? ''} onChange={e => upd(i, 1, e.target.value)} />
    <button type="button" className="btn !px-2" aria-label="Remove row" onClick={() => set(rows.filter((_, k) => k !== i))}><X className="h-4 w-4" /></button></div>)}
    <button type="button" className="btn" onClick={() => set([...rows, gpa ? ['A+', '3'] : ['', '']])}><Plus className="h-4 w-4" />{gpa ? (bn ? 'বিষয় যোগ' : 'Add subject') : (bn ? 'সেমিস্টার যোগ' : 'Add semester')}</button></div>
}
export default function CalcView({ slug }) {
  const c = bySlug(slug), { lang, user, login, t } = useApp(), defaults = () => Object.fromEntries(c.fields.map(f => [f.k, f.def ?? '']))
  const [v, setV] = useState(defaults), [res, setRes] = useState(null), [err, setErr] = useState(''), [msg, setMsg] = useState(''), [rates, setRates] = useState(null), [upd, setUpd] = useState(''), [touched, setTouched] = useState(false)
  useEffect(() => {
    const q = new URLSearchParams(location.search).get('v')
    try { const s = q || localStorage.getItem('mt:' + slug); if (s) setV(x => ({ ...x, ...JSON.parse(s) })); if (q) setTouched(true) } catch {}
    if (c.rates) fetch('https://open.er-api.com/v6/latest/USD').then(r => r.json()).then(d => { setRates(d.rates); setUpd((d.time_last_update_utc || '').slice(0, 16)) }).catch(() => {})
  }, [c.rates, slug])
  useEffect(() => {
    const id = setTimeout(() => { try { setRes(c.run({ ...v, __rates: rates })); setErr('') } catch (x) { setRes(null); setErr(touched ? x.message : '') } }, 250)
    return () => clearTimeout(id)
  }, [v, rates, touched])
  useEffect(() => { if (touched) try { localStorage.setItem('mt:' + slug, JSON.stringify(v)) } catch {} }, [v, touched])
  const flash = m => { setMsg(m); setTimeout(() => setMsg(''), 2500) }
  const text = res ? toText(res) : ''
  const set = (k, x) => { setTouched(true); setV(o => ({ ...o, [k]: x })) }
  const save = async bm => { if (!res) return; if (!user) { flash(t.needLogin); return login() } try { await saveCalc(user.uid, { title: c.en, type: c.cat, calculator: c.slug, inputs: v, result: text, isBookmarked: !!bm }); flash(t.saved) } catch (x) { setErr(x.message) } }
  const exp = k => import('../lib/export.js').then(m => k === 'pdf' ? m.toPDF(c.en, res) : m.toExcel(c.en, v, res))
  const share = () => navigator.clipboard.writeText(`${location.origin}/${c.slug}/?v=${encodeURIComponent(JSON.stringify(v))}`).then(() => flash(t.copied))
  const key = k => { setTouched(true); setV(o => ({ ...o, expr: k === 'C' ? '' : k === '⌫' ? o.expr.slice(0, -1) : o.expr + k })) }
  const reset = () => { setV(defaults()); setTouched(false); try { localStorage.removeItem('mt:' + slug) } catch {} }
  const swap = () => { setTouched(true); setV(o => ({ ...o, from: o.to, to: o.from })) }
  const isExpr = c.fields[0].k === 'expr', canSwap = c.fields.some(f => f.k === 'from') && c.fields.some(f => f.k === 'to'), isRows = slug === 'gpa-calculator' || slug === 'cgpa-calculator'
  const waiting = c.rates && !rates
  return <div className="grid gap-6 lg:grid-cols-2">
    <form onSubmit={e => { e.preventDefault(); setTouched(true) }} className="card space-y-4 p-6">
      {c.fields.map(f => <label key={f.k} className="block text-sm font-semibold text-slate-700 dark:text-slate-200">{lang === 'bn' ? f.bn : f.en}
        {isRows && f.k === 'rows' ? <div className="mt-1.5 font-normal"><Rows gpa={slug === 'gpa-calculator'} value={v.rows} onChange={x => set('rows', x)} lang={lang} /></div>
          : f.type === 'select' ? <select className="inp mt-1.5 font-normal" value={v[f.k]} onChange={e => set(f.k, e.target.value)}>{f.opts.map(o => { const [a, b] = Array.isArray(o) ? o : [o, o]; return <option key={a} value={a}>{b}</option> })}</select>
            : f.type === 'area' ? <textarea rows={6} className="inp mt-1.5 font-mono font-normal" value={v[f.k]} onChange={e => set(f.k, e.target.value)} />
              : <input className={`inp mt-1.5 font-normal ${isExpr ? 'font-mono text-xl' : ''}`} type={f.type === 'date' ? 'date' : 'text'} inputMode={f.type === 'number' ? 'decimal' : undefined} autoComplete="off" value={v[f.k]} onChange={e => set(f.k, e.target.value)} />}</label>)}
      {isExpr && <Keypad sci={slug === 'scientific-calculator'} onKey={key} />}
      <div className="flex gap-2">
        <button className="btn-primary flex-1">{isExpr ? '=' : t.calc}</button>
        {canSwap && <button type="button" className="btn" onClick={swap} aria-label="Swap"><ArrowLeftRight className="h-4 w-4" />{lang === 'bn' ? 'অদলবদল' : 'Swap'}</button>}
        <button type="button" className="btn" onClick={reset} aria-label="Reset"><RotateCcw className="h-4 w-4" />{lang === 'bn' ? 'রিসেট' : 'Reset'}</button></div>
      <p className="text-xs text-slate-400">{lang === 'bn' ? 'ইনপুট বদলালেই ফলাফল নিজে থেকে আপডেট হয়।' : 'Results update automatically as you type.'}</p>
    </form>
    <div className="space-y-4" aria-live="polite">
      {err && <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">{err}</p>}
      {!res && !err && <div className="card grid min-h-40 place-items-center border-dashed p-6 text-center text-slate-400">{waiting ? (lang === 'bn' ? 'লাইভ রেট লোড হচ্ছে…' : 'Loading live rates…') : t.result}</div>}
      {res && <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-primary to-indigo-600 p-6 text-white"><div className="text-sm text-blue-100">{res[0].label}</div><div className="mt-1 break-all text-3xl font-extrabold sm:text-4xl">{nf(res[0].value, lang)}</div></div>
        {res.length > 1 && <dl className="divide-y divide-slate-100 px-6 dark:divide-slate-700">{res.slice(1).map(x => <div key={x.label} className="flex justify-between gap-4 py-3"><dt className="text-slate-500 dark:text-slate-400">{x.label}</dt><dd className="font-semibold">{nf(x.value, lang)}</dd></div>)}</dl>}
        {c.rates && upd && <p className="px-6 pb-2 text-xs text-slate-400">{lang === 'bn' ? 'রেট আপডেট' : 'Rates updated'}: {upd} UTC</p>}
        <div className="flex flex-wrap gap-2 border-t border-slate-100 p-4 dark:border-slate-700">
          <button className="btn" onClick={() => navigator.clipboard.writeText(text).then(() => flash(t.copied))}><Copy className="h-4 w-4" />{t.copy}</button>
          <button className="btn" onClick={() => save(false)}><Save className="h-4 w-4" />{t.save}</button>
          <button className="btn" onClick={() => save(true)}><Star className="h-4 w-4" />{t.bm}</button>
          <button className="btn" onClick={share}><Share2 className="h-4 w-4" />{t.share}</button>
          <button className="btn" onClick={() => exp('pdf')}><FileText className="h-4 w-4" />PDF</button>
          <button className="btn" onClick={() => exp('xlsx')}><Table className="h-4 w-4" />Excel</button></div>
        {msg && <p className="px-6 pb-4 text-sm font-medium text-green-600 dark:text-green-400">{msg}</p>}</div>}
      {c.f && <div className="card p-5 text-sm"><h2 className="mb-1 font-bold">{lang === 'bn' ? 'সূত্র / নিয়ম' : 'Formula / rules'}</h2><p className="text-slate-600 dark:text-slate-300">{c.f}</p></div>}
    </div></div>
}
export function Related({ slug }) {
  const { lang, t } = useApp(), me = bySlug(slug), L = CALCS.filter(x => x.cat === me.cat && x.slug !== slug)
  return <section className="mt-12"><h2 className="mb-3 text-lg font-bold">{t.related}</h2><ul className="flex flex-wrap gap-2">{L.map(x => <li key={x.slug}><Link className="btn" href={`/${x.slug}/`}>{lang === 'bn' ? x.bn : x.en}</Link></li>)}</ul></section>
}
