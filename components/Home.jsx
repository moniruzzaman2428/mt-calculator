'use client'
import Link from 'next/link'
import { Calculator, GraduationCap, Wallet, ArrowLeftRight, ChevronRight, ShieldCheck, Cloud, Languages } from 'lucide-react'
import { CALCS, CATS } from '../lib/calculators.js'
import { useApp } from './Providers.jsx'
const IC = { general: Calculator, academic: GraduationCap, finance: Wallet, converter: ArrowLeftRight }
const TINT = { general: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300', academic: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300', finance: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300', converter: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300' }
export default function Home() {
  const { lang, t } = useApp()
  return <div>
    <section className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-blue-600 to-indigo-700 p-8 text-white shadow-lg sm:p-12">
      <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
      <h1 className="relative text-3xl font-extrabold tracking-tight sm:text-5xl">MT Calculator</h1>
      <p className="relative mt-3 max-w-xl text-lg text-blue-100">{t.tag}</p>
      <div className="relative mt-6 flex flex-wrap gap-3 text-sm">
        {[[Cloud, lang === 'bn' ? 'ক্লাউড সিঙ্ক' : 'Cloud sync'], [Languages, lang === 'bn' ? 'বাংলা ও ইংরেজি' : 'Bengali & English'], [ShieldCheck, lang === 'bn' ? '১০০% ফ্রি' : '100% free']].map(([I, x]) => <span key={x} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur"><I className="h-4 w-4" />{x}</span>)}
      </div></section>
    {CATS.map(k => { const I = IC[k]; return <section key={k} className="mb-10">
      <h2 className="mb-4 flex items-center gap-2.5 text-xl font-bold"><span className={`grid h-9 w-9 place-items-center rounded-xl ${TINT[k]}`}><I className="h-5 w-5" /></span>{t.cats[k]}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{CALCS.filter(c => c.cat === k).map(c => <Link key={c.slug} href={`/${c.slug}/`} className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md">
        <div className="flex items-start justify-between gap-2"><div className="font-semibold leading-snug">{lang === 'bn' ? c.bn : c.en}</div><ChevronRight className="h-5 w-5 shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-primary" /></div>
        <p className="mt-2 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{c.d}</p></Link>)}</div></section> })}</div>
}
