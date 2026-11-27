import { notFound } from 'next/navigation'
import { CALCS, bySlug } from '../../lib/calculators.js'
import { HOWTO } from '../../lib/howto.js'
import CalcView, { Related } from '../../components/CalcView.jsx'
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://mtcalc.com'
export const dynamicParams = false
export async function generateStaticParams() { return CALCS.map(c => ({ slug: c.slug })) }
export function generateMetadata({ params }) {
  const c = bySlug(params.slug); if (!c) return {}
  const description = `${c.en}: ${c.d} Free on MT Calculator.`
  return { title: c.en, description, alternates: { canonical: `/${c.slug}/` }, openGraph: { title: `${c.en} | MT Calculator`, description, url: `${SITE}/${c.slug}/` }, twitter: { title: `${c.en} | MT Calculator`, description } }
}
export default function Page({ params }) {
  const c = bySlug(params.slug); if (!c) notFound()
  const [formula, example] = HOWTO[c.slug]
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: c.en, description: c.d, applicationCategory: 'UtilityApplication', operatingSystem: 'Web', url: `${SITE}/${c.slug}/`, offers: { '@type': 'Offer', price: '0', priceCurrency: 'BDT' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: `What does the ${c.en} do?`, acceptedAnswer: { '@type': 'Answer', text: c.d } }, { '@type': 'Question', name: `How is the ${c.en} calculated?`, acceptedAnswer: { '@type': 'Answer', text: `${formula} Example: ${example}` } }] }]
  return <><h1 className="text-3xl font-extrabold tracking-tight">{c.en}</h1><p className="mb-8 mt-1 text-slate-500">{c.bn}</p>
    <CalcView slug={c.slug} />
    <section className="card mt-10 max-w-prose p-6"><h2 className="mb-2 text-lg font-bold">What does the {c.en} do?</h2><p className="text-slate-600 dark:text-slate-300">{c.d}</p>{c.f && <p className="mt-3 text-sm text-slate-500"><strong>Formula:</strong> {c.f}</p>}</section>
    <section className="mt-6 max-w-prose"><h2 className="mb-2 font-semibold">How is the {c.en} calculated?</h2><p className="text-slate-600 dark:text-slate-300">{formula}</p><p className="mt-2 text-slate-600 dark:text-slate-300"><b>Example:</b> {example}</p></section>
    <Related slug={c.slug} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /></>
}
