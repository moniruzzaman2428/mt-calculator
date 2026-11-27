import './globals.css'
import Providers from '../components/Providers.jsx'
import Header from '../components/Header.jsx'
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://mtcalc.com'
export const metadata = { metadataBase: new URL(SITE), title: { default: 'MT Calculator – Free All-in-One Calculator', template: '%s | MT Calculator' }, description: 'Free GPA, CGPA, EMI, currency, land (katha, bigha) and unit calculators in Bengali and English.', openGraph: { siteName: 'MT Calculator', type: 'website' }, twitter: { card: 'summary_large_image' } }
export default function RootLayout({ children }) {
  return <html lang="en" suppressHydrationWarning><body className="min-h-screen bg-slate-50 text-slate-900 dark:bg-ink dark:text-slate-100">
    <Providers><Header /><main className="mx-auto max-w-6xl px-4 py-10">{children}</main>
      <footer className="mt-10 border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-panel">© MT Calculator · Free forever · Made in Bangladesh</footer></Providers></body></html>
}
