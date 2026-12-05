import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { NEPAL_IMAGES } from '../src/data/nepalImages.js'

const source = readFileSync('src/pages/Home.jsx', 'utf8').replace(/\r\n/g, '\n')
const baseline = execFileSync('git', ['show', 'e2b2cdc:src/pages/Home.jsx'], { encoding: 'utf8' }).replace(/\r\n/g, '\n')
const html = readFileSync('dist-prototype/index.html', 'utf8')

test('only the third homepage card and approved photo import change', () => {
  const protect = s => s.replace(/import \{ NEPAL_IMAGES \} from '[^']+'\n/, '').replace(/              \{\/\* Card 3[\s\S]*?(?=\n\n            <\/div>)/, '')
  assert.equal(protect(source), protect(baseline))
})

test('featured order, provisional copy, CTA and responsive image are present in initial HTML', () => {
  const section = html.slice(html.indexOf('Signature Himalayan Retreats'), html.indexOf('Explore all wellness retreats'))
  const links = [...section.matchAll(/href="(\/retreats\/[^"]+)"/g)].map(m => m[1])
  assert.deepEqual(links, ['/retreats/panchachuli-wellness', '/retreats/womens-retreat', '/retreats/nepal-inner-harmony'])
  for (const text of ['Nepal — The Art of Inner Harmony', 'COMING SOON', '7 Days / 6 Nights', 'Kathmandu · Pokhara · Nepal', 'Gentle wellness · Sacred traditions · Nepali culture · Acrylic painting', 'Upcoming retreat · Dates to be announced', 'Discover the Retreat', 'Be among the first to experience an unforgettable journey to Nepal. Register your interest today — no payment required.']) assert.ok(section.includes(text), text)
  const nepal = section.slice(section.indexOf('href="/retreats/nepal-inner-harmony"'))
  assert.doesNotMatch(nepal, /€|₹|InStock|Book Now|remaining places|countdown|From /i)
  assert.ok(nepal.includes(NEPAL_IMAGES.hero.alt))
  for (const variant of NEPAL_IMAGES.hero.srcSet.split(', ')) assert.ok(readFileSync('public' + variant.split(' ')[0]).length > 1000)
})

test('Borderlands retains collection, footer, route and sitemap access', () => {
  for (const path of ['src/pages/InternationalRetreats.jsx', 'src/components/Footer.jsx', 'src/App.jsx', 'public/sitemap.xml']) assert.match(readFileSync(path, 'utf8'), /\/retreats\/borderlands-himalaya/)
  assert.ok(readFileSync('dist-prototype/retreats/borderlands-himalaya/index.html').length > 1000)
})
