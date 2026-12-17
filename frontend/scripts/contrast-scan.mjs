import { execSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const base = process.argv[2] ?? 'http://localhost:5173'
const routes = ['/', '/?demo=1', '/about', '/honours', '/how-winners-are-chosen', '/faq', '/terms-and-privacy', '/partners-and-media', '/contact', '/news', '/nominees', '/nominate', '/vote', '/zzz']
const dir = mkdtempSync(join(tmpdir(), 'gega-lh-'))
let total = 0

for (const [i, route] of routes.entries()) {
  const out = join(dir, `${i}.json`)
  try {
    execSync(
      `npx --yes lighthouse@13.5.0 "${base}${route}" --only-categories=accessibility --output=json --output-path="${out}" --disable-full-page-screenshot --quiet --chrome-flags="--headless=new --force-prefers-reduced-motion"`,
      { stdio: 'ignore' },
    )
  } catch {
    console.log(`${route}: Lighthouse failed. Is npm run dev running?`)
    continue
  }
  const audit = JSON.parse(readFileSync(out, 'utf8')).audits['color-contrast']
  const items = audit?.details?.items ?? []
  console.log(`\n${route}: ${items.length} contrast problem(s)`)
  for (const item of items) {
    total += 1
    const why = item.node?.explanation ?? ''
    const ratio = why.match(/contrast of ([\d.]+)/)?.[1]
    const fg = why.match(/foreground color: (#\w+)/)?.[1]
    const bg = why.match(/background color: (#\w+)/)?.[1]
    console.log(`  ${ratio} ${fg} on ${bg}  ${item.node?.selector}`)
    console.log(`    ${(item.node?.snippet ?? '').slice(0, 110)}`)
  }
}
rmSync(dir, { recursive: true, force: true })
console.log(`\nTotal: ${total}`)