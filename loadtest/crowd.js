// k6 crowd test against STAGING only.  MODE=nominate or MODE=vote
import http from 'k6/http'
import { check, sleep } from 'k6'

const BASE = __ENV.BASE || 'https://staging.thegegawards.com'
const MODE = __ENV.MODE || 'nominate'
const VUS = Number(__ENV.VUS || 10)

export const options = {
  stages: [
    { duration: '30s', target: VUS },
    { duration: '1m', target: VUS },
    { duration: '15s', target: 0 },
  ],
  thresholds: { http_req_failed: ['rate<0.01'], http_req_duration: ['p(95)<3000'] },
}

function headers() {
  const token = http.cookieJar().cookiesForURL(BASE)['XSRF-TOKEN']
  return { Accept: 'application/json', 'X-XSRF-TOKEN': token ? decodeURIComponent(token[0]) : '' }
}

function post(path, body) {
  return http.post(`${BASE}/api${path}`, body, { headers: headers() })
}

function ok(res, status, name) {
  const passed = check(res, { [name]: (r) => r.status === status })
  if (!passed) console.warn(`${name}: ${res.status} ${String(res.body).slice(0, 150)}`)
  return passed
}

export default function () {
  const id = `${__VU}-${__ITER}-${Date.now()}`
  const email = `p${id}@loadtest.example`

  http.get(`${BASE}/api/csrf`)
  if (!ok(post('/verify/request', { channel: 'email', contact: email, turnstile_token: 'XXXX.DUMMY.TOKEN.XXXX' }), 200, 'code requested')) return
  sleep(1)
  if (!ok(post('/verify/confirm', { contact: email, code: '246810' }), 200, 'code confirmed')) return

  if (MODE === 'nominate') {
    const category = 1 + Math.floor(Math.random() * 24)
    ok(post('/nominations', {
      category_id: String(category),
      nominee_name: `Load Person ${id}`,
      nominee_role: 'Tester',
      reasons: 'Load test entry. '.repeat(6),
      nominator_name: 'Load Tester',
      nominator_email: email,
      nominator_phone: '+2348031234567',
      consent: '1',
      consent_version: '1.0',
    }), 201, 'nomination stored')
  } else {
    const ballot = http.get(`${BASE}/api/ballot`, { headers: headers() })
    if (!ok(ballot, 200, 'ballot loaded')) return
    for (const c of ballot.json('data.categories')) {
      const pick = c.finalists[Math.floor(Math.random() * c.finalists.length)]
      ok(post('/votes', { category_id: String(c.id), candidate_id: String(pick.id) }), 201, 'vote stored')
      sleep(0.5)
    }
  }
  sleep(1)
}
