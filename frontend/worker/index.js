// Forwards /api/* to Laravel so the browser sees one origin, and caches the public
// read-only answers for a few seconds so most page views never reach PHP.
const DEFAULT_API = 'https://api-staging.thegegawards.com'

// Seconds. Only these exact GET paths are cached. Ballots, codes, votes and /api/csrf never are.
const TTL = {
  '/api/phases': 5,
  '/api/results': 15,
  '/api/news': 30,
  '/api/nominees': 30,
  '/api/categories': 60,
  '/api/honours': 60,
  '/api/channels': 60,
}

function ttlFor(pathname) {
  if (TTL[pathname] !== undefined) return TTL[pathname]
  if (pathname.startsWith('/api/news/')) return 30
  return 0
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)

    const api = env.API_ORIGIN || DEFAULT_API
    const ttl = request.method === 'GET' ? ttlFor(url.pathname) : 0

    const upstream = () => {
      const headers = new Headers(request.headers)
      headers.set('X-Forwarded-Host', url.host)
      headers.set('X-Real-Client-IP', request.headers.get('CF-Connecting-IP') ?? '')
      // Proves to Laravel that the address above came from us. Never pass on a visitor's own value.
      headers.delete('X-Proxy-Secret')
      if (env.PROXY_SECRET) headers.set('X-Proxy-Secret', env.PROXY_SECRET)
      if (ttl) headers.delete('Cookie')
      headers.delete('Host')
      return fetch(api + url.pathname + url.search, {
        method: request.method,
        headers,
        body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
        redirect: 'manual',
      })
    }

    if (!ttl) return upstream()

    const cache = caches.default
    const key = new Request(url.origin + url.pathname + url.search, { method: 'GET' })
    const hit = await cache.match(key)
    if (hit) {
      const reply = new Response(hit.body, hit)
      reply.headers.set('X-Edge-Cache', 'HIT')
      return reply
    }

    const response = await upstream()
    if (response.status !== 200) return response

    const headers = new Headers(response.headers)
    headers.delete('Set-Cookie')
    headers.set('Cache-Control', `public, max-age=${ttl}`)
    headers.set('X-Edge-Cache', 'MISS')
    const fresh = new Response(response.body, { status: 200, headers })
    ctx.waitUntil(cache.put(key, fresh.clone()))
    return fresh
  },
}