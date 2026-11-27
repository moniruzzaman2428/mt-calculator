import Link from 'next/link'
export const metadata = { title: 'Page not found' }
export default function NF() { return <div className="py-20 text-center"><h1 className="text-3xl font-bold">404</h1><p className="my-3">This page does not exist.</p><Link className="text-primary underline" href="/">Back to all calculators</Link></div> }
