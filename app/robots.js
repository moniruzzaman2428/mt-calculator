export const dynamic = 'force-static'
const S = process.env.NEXT_PUBLIC_SITE_URL || 'https://mtcalc.com'
export default () => ({ rules: { userAgent: '*', allow: '/', disallow: '/history/' }, sitemap: `${S}/sitemap.xml` })
