// Forwards /api/* to Laravel so the browser sees one origin. Everything else is the website.
const API = 'https://api-staging.thegegawards.com'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)

    const headers = new Headers(request.headers)
    headers.set('X-Forwarded-Host', url.host)
    headers.set('X-Real-Client-IP', request.headers.get('CF-Connecting-IP') ?? '')
    // Proves to Laravel that the address above came from us. Never pass on a visitor's own value.
    headers.delete('X-Proxy-Secret')
    if (env.PROXY_SECRET) headers.set('X-Proxy-Secret', env.PROXY_SECRET)
    headers.delete('Host')

    return fetch(API + url.pathname + url.search, {
      method: request.method,
      headers,
      body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
      redirect: 'manual',
    })
  },
}
