// Forwards /api/* to the Laravel API, so the browser sees one origin.
const API = 'https://api-staging.thegegawards.com'

export async function onRequest({ request }) {
  const url = new URL(request.url)
  const headers = new Headers(request.headers)
  headers.set('X-Forwarded-Host', url.host)
  headers.set('X-Real-Client-IP', request.headers.get('CF-Connecting-IP') ?? '')
  headers.delete('Host')
  const response = await fetch(API + url.pathname + url.search, {
    method: request.method,
    headers,
    body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
    redirect: 'manual',
  })
  return response
}