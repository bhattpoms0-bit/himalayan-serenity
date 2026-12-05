import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { parse } from '@babel/parser'
import sharp from 'sharp'
import postcss from 'postcss'
import { NEPAL_IMAGES as images } from '../src/data/nepalImages.js'
import { NEPAL_RETREAT as retreat } from '../src/data/nepalRetreat.js'
const source = readFileSync('src/pages/retreats/NepalInnerHarmony.jsx', 'utf8').replace(/\r\n/g, '\n')
const html = readFileSync('dist-prototype/retreats/nepal-inner-harmony/index.html', 'utf8')
function walk(node, visit) { if (!node || typeof node !== 'object') return; visit(node); for (const v of Object.values(node)) for (const child of Array.isArray(v) ? v : [v]) walk(child, visit) }
let handler
walk(parse(source, { sourceType: 'module', plugins: ['jsx'] }), n => { if (n.type === 'VariableDeclarator' && n.id.name === 'handleSubmit') handler = source.slice(n.init.start, n.init.end) })
const form = { name: 'Synthetic Nepal QA', email: 'qa@example.invalid', country: 'Synthetic', season: 'October', travellers: '2', message: 'Synthetic only' }
function mount(mode = 'success', gate) {
  const states = [], calls = [], guard = { current: false }
  const fetch = async (url, options) => { calls.push({ url, payload: JSON.parse(options.body) }); if (gate) await gate; if (mode === 'network') throw Error('mock'); return { ok: mode !== 'http', json: async () => { if (mode === 'json') throw Error('mock JSON'); return { success: mode !== 'refusal' } } } }
  const make = (status = 'idle') => new Function('form', 'status', 'submissionInFlight', 'setStatus', 'fetch', 'retreat', 'WEB3FORMS_ACCESS_KEY', `return (${handler})`)(form, status, guard, s => states.push(s), fetch, retreat, 'synthetic-key')
  return { make, calls, states, guard }
}
for (const mode of ['success', 'http', 'refusal', 'network', 'json']) test(`Nepal registration: ${mode} with in-memory provider only`, async () => {
  const app = mount(mode); await app.make()({ preventDefault() {} }); assert.equal(app.calls.length, 1); assert.equal(app.calls[0].url, 'https://api.web3forms.com/submit'); assert.equal(app.calls[0].payload.enquiry_type, 'nepal-inner-harmony-interest'); assert.equal(app.calls[0].payload.preferred_travel_month_or_season, form.season); assert.equal(app.calls[0].payload.number_of_interested_travellers, '2'); assert.equal(app.states.at(-1), mode === 'success' ? 'success' : 'error'); assert.equal(app.guard.current, false)
})
test('Nepal registration prevents concurrent submissions and repeat success', async () => {
  let release; const app = mount('success', new Promise(r => { release = r })); const first = app.make()({ preventDefault() {} }); await app.make()({ preventDefault() {} }); assert.equal(app.calls.length, 1); release(); await first; await app.make('success')({ preventDefault() {} }); assert.equal(app.calls.length, 1)
})
test('Nepal route has exactly seven days and six overnights in the correct sequence', () => {
  assert.equal(retreat.days.length, 7); assert.deepEqual(retreat.days.map(d => d.stay), ['Kathmandu Valley', 'Kathmandu Valley', 'Pokhara', 'Pokhara', 'Kathmandu Valley', 'Kathmandu Valley', null]); assert.equal(retreat.days.filter(d => d.meals.includes('Breakfast')).length, 6); assert.equal(retreat.days.filter(d => d.meals.includes('lunch')).length, 5); assert.equal(retreat.days.filter(d => /dinner/i.test(d.meals)).length, 6)
})
test('Nepal initial HTML has one H1, exact canonical, proposed status and bounded TouristTrip', () => {
  assert.equal((html.match(/<h1\b/g) || []).length, 1); assert.match(html, /<link rel="canonical" href="https:\/\/www.himalayanserenitytravel.com\/retreats\/nepal-inner-harmony"/); assert.ok(html.includes(retreat.notice)); const schemas = [...html.matchAll(/<script type="application\/ld\+json" data-useseo-schema>(.*?)<\/script>/g)].map(m => JSON.parse(m[1])); assert.equal(schemas.length, 1); assert.equal(schemas[0]['@type'], 'TouristTrip'); assert.equal(schemas[0].itinerary.itemListElement.length, 7); assert.doesNotMatch(JSON.stringify(schemas), /Offer|Product|InStock|price|rating|review|startDate|endDate/)
})
test('Nepal form has accessible labels, planning notice, provider classification and existing privacy', () => {
  for (const name of ['name', 'email', 'country', 'season', 'travellers', 'message']) { assert.ok(html.includes(`for="nepal-${name}"`)); assert.ok(html.includes(`id="nepal-${name}"`)) }; assert.match(html, /aria-describedby="nepal-form-notice"/); assert.match(html, /No place reserved/); assert.match(source, /<EnquiryPrivacy/); assert.doesNotMatch(source, /trackEnquiry|gtag|dataLayer|utils\/consent|window\.open/); assert.match(source, /No departure is guaranteed/)
})
test('Day 5 protects flight contingency; Day 6 hosts Kathmandu painting and farewell', () => {
  const day5 = retreat.days[4], day6 = retreat.days[5]
  assert.equal(day5.title, 'Return to the Valley'); assert.equal(day5.location, 'Pokhara to Kathmandu')
  assert.match(day5.items.join(' '), /Optional guided Swayambhunath/); assert.match(day5.note, /flight delays/)
  assert.match(day5.note, /conditional, not guaranteed/); assert.doesNotMatch(JSON.stringify(day5), /painting|workshop|farewell/i)
  assert.equal(day6.title, 'The Art of Stillness'); assert.equal(day6.location, 'Kathmandu')
  assert.match(day6.items.join(' '), /Kathmandu-based teacher/); assert.match(day6.items.join(' '), /composition, sketching and colour mixing/)
  assert.match(day6.items.join(' '), /Canvas, acrylic paints and brushes/); assert.match(day6.items.join(' '), /No previous painting experience/)
  assert.match(day6.items.join(' '), /Closing reflection circle.*proposed live Nepali acoustic music and farewell dinner/)
  assert.match(day6.note, /owner has identified/); assert.match(day6.note, /remain subject to confirmation/)
  assert.match(day6.note, /performer and venue remain subject/); assert.match(retreat.days[1].note, /actual Aarti schedule/)
  assert.doesNotMatch(JSON.stringify(day6), /Swayambhunath|Phewa Lake|lakeside/)
})

test('Four Kathmandu nights, two Pokhara nights, workshop copy and images agree', () => {
  assert.equal(retreat.days.filter(d => d.stay === 'Kathmandu Valley').length, 4)
  assert.equal(retreat.days.filter(d => d.stay === 'Pokhara').length, 2)
  assert.ok(retreat.included.includes('Day 6 guided acrylic painting workshop in Kathmandu with canvas and materials.'))
  assert.match(retreat.highlights[4][1], /Day 6 in Kathmandu/)
  assert.match(retreat.practical.at(-1)[1], /Day 6 acrylic painting workshop in Kathmandu/)
  assert.match(source, /images.cooking, images.heritage, images.painting, images.sunrise/)
  assert.match(html, /4 proposed nights/); assert.match(html, /2 proposed nights/)
  assert.doesNotMatch(source + JSON.stringify(retreat), /Day 5[^.<]*?(?:painting|Creativity)|Nights 3, 4 (?:and|&amp;) 5/)
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json" data-useseo-schema>(.*?)<\/script>/)[1])
  assert.equal(schema.itinerary.itemListElement[4].name, 'Day 5 \u2014 Return to the Valley: Pokhara to Kathmandu')
  assert.equal(schema.itinerary.itemListElement[5].name, 'Day 6 \u2014 The Art of Stillness: Kathmandu')
})

test('New route and sitemap are unique; social card exists; no unverified destination photo paths', () => {
  assert.equal((readFileSync('src/App.jsx','utf8').match(/path="\/retreats\/nepal-inner-harmony"/g)||[]).length,1); assert.equal((readFileSync('public/sitemap.xml','utf8').match(/\/retreats\/nepal-inner-harmony</g)||[]).length,1); assert.ok(readFileSync('public' + images.sunrise.src).length>1000); assert.doesNotMatch(source, /https:\/\/(?:images\.|unsplash)/)
})
test('Existing commercial pages, analytics, privacy, navigation and configuration match approved production bytes', () => {
  for (const path of ['src/data/retreats.js','src/pages/Home.jsx','src/pages/retreats/KumaonWellness.jsx','src/pages/retreats/WomensRetreat.jsx','src/pages/AdiKailashExpedition.jsx','src/pages/Contact.jsx','src/components/Navbar.jsx','src/components/GlobalNav.jsx','src/components/Footer.jsx','src/components/CookieConsent.jsx','src/components/EnquiryPrivacy.jsx','src/components/WhatsAppButton.jsx','src/utils/consent.js','vercel.json','package.json','package-lock.json']) {
    const baseline = execFileSync('git', ['show',`0c7c0cf10e6589cb00412e9e497fded17fa31608:${path}`], { encoding:'utf8' }).replace(/\r\n/g,'\n'); const current = readFileSync(path,'utf8').replace(/\r\n/g,'\n'); const protectedContent = text => path === 'src/pages/Home.jsx' ? text.replace(/import \{ NEPAL_IMAGES \} from '[^']+'\n/, '').replace(/              \{\/\* Card 3[\s\S]*?(?=\n\n            <\/div>)/, '') : text; assert.equal(protectedContent(current),protectedContent(baseline),path)
  }
})
test('Original four international card objects and shared renderer retain production source', () => {
  const path='src/pages/InternationalRetreats.jsx'; const old=execFileSync('git',['show',`0c7c0cf10e6589cb00412e9e497fded17fa31608:${path}`],{encoding:'utf8'}).replace(/\r\n/g,'\n'); const now=readFileSync(path,'utf8').replace(/\r\n/g,'\n'); const cards=s=>s.slice(s.indexOf('const RETREAT_CARDS = ['),s.indexOf('\n]\n',s.indexOf('const RETREAT_CARDS = ['))); assert.ok(cards(now).startsWith(cards(old))); const render=s=>s.slice(s.indexOf('{RETREAT_CARDS.map'),s.indexOf('))}',s.indexOf('{RETREAT_CARDS.map'))); assert.equal(render(now),render(old))
})

test('Approved Nepal photographs have real responsive assets, dimensions and meaningful scene descriptions', async () => {
  assert.equal(Object.keys(images).length, 12)
  for (const photo of Object.values(images)) {
    assert.ok(photo.alt.length > 45)
    assert.doesNotMatch(photo.alt, /confirmed|our hotel|your artist|our host/i)
    const variants = photo.srcSet.split(', ').map(item => item.split(' '))
    assert.ok(variants.length >= 2 && variants.length <= 3)
    for (const [url, width] of variants) {
      assert.match(url, /^\/images\/retreats\/nepal\/(?:editorial\/)?[a-z-]+-\d+\.webp$/)
      const meta = await sharp('public' + url).metadata()
      assert.equal(meta.width, Number(width.replace('w','')))
      assert.equal(meta.format, 'webp')
      assert.ok(meta.width <= 1920)
      assert.ok(readFileSync('public' + url).length < 250000, url)
      if (photo !== images.aarti) assert.ok(html.includes(url), 'Every displayed variant is emitted in static page HTML')
    }
    if (photo !== images.aarti) assert.ok(html.includes(`width="${photo.width}" height="${photo.height}"`))
  }
})
test('Nepal image loading and planning context are preserved in initial HTML', () => {
  const hero=html.match(/<img[^>]+class="nepal-hero-photo"[^>]*>/)?.[0]
  assert.ok(hero)
  assert.match(hero,/loading="eager"/)
  assert.match(hero,/fetchPriority="high"/i)
  assert.match(hero,/sizes="100vw"/)
  assert.equal((html.match(/class="nepal-day-photo"/g)||[]).length,7)
  assert.equal((html.match(/class="nepal-highlight-photo"/g)||[]).length,5)
  assert.match(html,/loading="lazy"/)
  assert.match(html,/do not identify confirmed accommodation, hosts, artists/)
  assert.match(html,/Departure dates to be announced/)
  assert.match(html,/Upcoming Nepal Retreat/)
})

test('Itinerary refinement preserves the submission handler, SEO initializer and social image exactly', () => {
  const digest=value=>createHash('sha256').update(value).digest('hex')
  const handlerStart=source.indexOf('  const handleSubmit ='), handlerEnd=source.indexOf('\n  return <div',handlerStart)
  const seoStart=source.indexOf('  useSEO({'), seoEnd=source.indexOf('\n  const [form',seoStart)
  assert.equal(digest(source.slice(handlerStart,handlerEnd)), '614b35ac5539facbb63f19346e579e9dc59fad16ef1e998d11198814557f495c')
  assert.equal(digest(source.slice(seoStart,seoEnd)), '2b434f5a4a340b92a7246d506e6d3cb17ad1f4ed29a49c0659a5bcd768d22a5c')
  assert.equal(images.sunrise.src, '/images/retreats/nepal/himalayan-sunrise-1280.webp', 'existing social metadata image is preserved')
})

test('All seven mobile/tablet days reset desktop column placement, including even rows', () => {
  const css=postcss.parse(readFileSync('src/pages/retreats/nepal-inner-harmony.css','utf8'))
  function column(width,day,kind) {
    let winner={specificity:-1,value:undefined}
    css.walkRules(rule=>{
      let parent=rule.parent
      while(parent) { if(parent.type==='atrule' && parent.name==='media') { const max=parent.params.match(/max-width:\s*(\d+)px/); if(max && width>Number(max[1])) return }; parent=parent.parent }
      for(const selector of rule.selector.split(',')) {
        if(!selector.includes('.'+kind) || !selector.includes('.nepal-day')) continue
        if(selector.includes(':nth-child(even)') && day%2) continue
        const nth=selector.match(/:nth-child\((\d+)\)/); if(nth && day!==Number(nth[1])) continue
        const specificity=(selector.match(/\.[a-z-]+/g)||[]).length+(selector.match(/:nth-child/g)||[]).length
        for(const decl of rule.nodes) if(decl.prop==='grid-column' && specificity>=winner.specificity) winner={specificity,value:decl.value}
      }
    })
    return winner.value
  }
  for(const width of [390,768]) for(let day=1;day<=7;day++) for(const kind of ['nepal-day-copy','nepal-day-visual']) assert.equal(column(width,day,kind),'auto',`${width}px day ${day} ${kind}`)
  assert.equal(column(1440,1,'nepal-day-visual'),'1'); assert.equal(column(1440,1,'nepal-day-copy'),'2')
  assert.equal(column(1440,2,'nepal-day-visual'),'2'); assert.equal(column(1440,2,'nepal-day-copy'),'1')
})


test('N1.1 preserves approved photography, hero, grid, other days and experience themes', () => {
  const baseline = path => execFileSync('git', ['show', `b2c8ac75b46108a4729fd9b00ddc8bee2c96473f:${path}`], { encoding: 'utf8' }).replace(/\r\n/g, '\n')
  const original = JSON.parse(baseline('src/data/nepalRetreat.js').split(' = ')[1])
  for (const index of [0, 1, 2, 3, 6]) assert.deepEqual(retreat.days[index], original.days[index])
  assert.deepEqual(retreat.highlights.map(h => h[0]), original.highlights.map(h => h[0]))
  for (const path of ['src/data/nepalImages.js', 'src/pages/retreats/nepal-inner-harmony.css', 'public/sitemap.xml']) assert.equal(readFileSync(path, 'utf8').replace(/\r\n/g, '\n'), baseline(path))
  const oldPage = baseline('src/pages/retreats/NepalInnerHarmony.jsx')
  const hero = text => text.slice(text.indexOf('<header className="nepal-hero">'), text.indexOf('</header>'))
  assert.equal(hero(source), hero(oldPage))
})
