const prod = process.env.NODE_ENV === 'production'
// Static export only for production builds (the dev server's export check rejects dynamic routes)
export default { ...(prod ? { output: 'export' } : {}), trailingSlash: true, images: { unoptimized: true } }
