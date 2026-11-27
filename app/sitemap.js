import { CALCS } from '../lib/calculators.js'
export const dynamic = 'force-static'
const S = process.env.NEXT_PUBLIC_SITE_URL || 'https://mtcalc.com'
export default () => [{ url: `${S}/`, priority: 1 }, ...CALCS.map(c => ({ url: `${S}/${c.slug}/`, priority: 0.8 }))]
