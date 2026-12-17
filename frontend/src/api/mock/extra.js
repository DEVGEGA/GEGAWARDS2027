import { ApiError } from '../errors.js'
import { getDemoState } from './demo.js'
import { demo } from './demoImages.js'
import { CATEGORIES, NOMINABLE } from './fixtures.js'

const NEWS = [
  { slug: 'finalists-announced', title: 'The finalists are announced and voting opens', published_at: '2027-03-17T09:00:00+01:00', image: demo('demo-news-1') },
  { slug: 'nominations-open', title: 'Nominations open for the Gateway Excellence & Governance Awards', published_at: '2027-02-09T09:00:00+01:00', image: demo('demo-news-2') },
  { slug: 'soft-launch', title: 'GEGA 2027 soft launch: the honours, the rules and how winners are chosen', published_at: '2027-01-26T09:00:00+01:00', image: demo('demo-news-3') },
]

export function extraRoutes(method, path, body) {
  const { news, phases } = getDemoState()
  if (method === 'GET' && path === '/categories') return { data: NOMINABLE }
  if (method === 'GET' && path === '/news') return { data: news ? NEWS : [] }
  if (method === 'GET' && path.startsWith('/news/')) {
    const item = NEWS.find((n) => `/news/${n.slug}` === path)
    if (!item) throw new ApiError(404, 'not_found')
    return { data: item }
  }
  if (method === 'GET' && path === '/nominees') {
    if (phases.voting === 'upcoming') return { data: [] }
    return {
      data: CATEGORIES.map((c) => ({
        id: c.id,
        name: c.name,
        finalists: ['A', 'B', 'C'].map((l, i) => ({
          id: `${c.id}${l}`,
          name: `Finalist ${l}`,
          image: demo(`demo-portrait-${i + 1}`),
        })),
      })),
    }
  }
  if (method === 'GET' && path === '/results') {
    if (phases.results === 'open') {
      return { data: { status: 'published', winners: CATEGORIES.map((c) => ({ category: c.name, winner: 'Finalist A' })) } }
    }
    return { data: { status: phases.audit === 'open' ? 'auditing' : 'locked' } }
  }
  if (method === 'POST' && path === '/contact') {
    if (!body?.message) throw new ApiError(422, 'invalid')
    return { data: { received: true } }
  }
  return null
}