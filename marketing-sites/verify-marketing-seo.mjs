/**
 * Automated SEO, Anti-Duplication & Standalone Integrity Verification Suite
 * for all 7 Jo's Rural Cars UK Regional Marketing Websites.
 *
 * Run: npm run marketing:verify
 */

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { SITES } from './sites-data.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const domainsConfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'domains.json'), 'utf8'));

let passed = 0;
let failed = 0;

function check(label, fn) {
  try {
    fn();
    passed++;
  } catch (err) {
    console.error(`❌ [FAIL] ${label}: ${err.message}`);
    failed++;
  }
}

console.log('===============================================================');
console.log("   JO'S RURAL CARS — 7 UK MARKETING SITES SEO & AUDIT SUITE    ");
console.log('===============================================================\n');

const seenTitles = new Set();
const seenDescs = new Set();
const seenH1s = new Set();
const seenFaqQuestions = new Set();
const seenQuotes = new Set();

check('Exactly 7 UK standalone marketing websites are configured', () => {
  assert.equal(SITES.length, 7);
});

for (const site of SITES) {
  const dir = path.join(__dirname, site.folder);
  const expectedOrigin = domainsConfig.sites[site.folder].replace(/\/+$/, '');
  const requiredFiles = [
    'index.html',
    'styles.css',
    'app.js',
    'robots.txt',
    'sitemap.xml',
    'vercel.json',
    'site-config.json',
    'favicon.ico',
    'favicon-32x32.png',
    'favicon-48x48.png',
    'favicon-96x96.png',
    'favicon-192x192.png',
    'apple-touch-icon.png',
    'site.webmanifest'
  ];

  check(`[${site.folder}] All required standalone files exist`, () => {
    for (const f of requiredFiles) {
      assert.ok(fs.existsSync(path.join(dir, f)), `Missing ${f}`);
    }
  });

  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const robots = fs.readFileSync(path.join(dir, 'robots.txt'), 'utf8');
  const sitemap = fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8');
  const vercel = JSON.parse(fs.readFileSync(path.join(dir, 'vercel.json'), 'utf8'));
  const siteCfg = JSON.parse(fs.readFileSync(path.join(dir, 'site-config.json'), 'utf8'));

  check(`[${site.folder}] Valid HTML5, unique <title> (<=70 chars) & unique meta description`, () => {
    assert.match(html, /^<!DOCTYPE html>/i);
    assert.match(html, /<html[^>]*lang="en-GB"/i);

    const tMatch = html.match(/<title>([^<]+)<\/title>/i);
    assert.ok(tMatch, 'Missing <title>');
    const title = tMatch[1].trim();
    assert.ok(title.length >= 30 && title.length <= 70, `Title length ${title.length} outside 30-70: "${title}"`);
    assert.ok(!seenTitles.has(title), `Duplicate title: ${title}`);
    seenTitles.add(title);

    const dMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    assert.ok(dMatch, 'Missing meta description');
    const desc = dMatch[1].trim();
    assert.ok(desc.length >= 110 && desc.length <= 170, `Description length ${desc.length} outside 110-170`);
    assert.ok(!seenDescs.has(desc), `Duplicate description`);
    seenDescs.add(desc);
  });

  check(`[${site.folder}] Canonical, hreflang, Open Graph, Twitter Cards & Geo tags present`, () => {
    assert.ok(html.includes(`<link rel="canonical" href="${expectedOrigin}/"`), 'Canonical mismatch');
    assert.ok(html.includes(`hreflang="en-gb" href="${expectedOrigin}/"`), 'Missing hreflang en-gb');
    assert.ok(html.includes(`property="og:url" content="${expectedOrigin}/"`), 'Missing og:url');
    assert.ok(html.includes(`name="twitter:url" content="${expectedOrigin}/"`), 'Missing twitter:url');
    assert.ok(html.includes(`name="geo.region" content="${site.geoRegion}"`), 'Missing geo.region');
    assert.ok(html.includes(`name="geo.position"`), 'Missing geo.position');
    assert.ok(html.includes(`name="ICBM"`), 'Missing ICBM');
  });

  check(`[${site.folder}] Valid JSON-LD with TaxiService, LocalBusiness, FAQPage (6 items) & BreadcrumbList`, () => {
    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    assert.ok(ldMatch, 'Missing JSON-LD');
    const parsed = JSON.parse(ldMatch[1]);
    assert.equal(parsed['@context'], 'https://schema.org');
    const graph = parsed['@graph'];
    assert.ok(Array.isArray(graph), 'JSON-LD missing @graph');

    const website = graph.find(x => x['@type'] === 'WebSite');
    const service = graph.find(x => x['@type'] === 'TaxiService');
    const faq = graph.find(x => x['@type'] === 'FAQPage');
    const crumb = graph.find(x => x['@type'] === 'BreadcrumbList');
    assert.ok(website, 'Missing WebSite schema');
    assert.ok(service, 'Missing TaxiService');
    assert.ok(faq && faq.mainEntity.length === 6, 'Expected 6 FAQ items in JSON-LD');
    assert.ok(crumb, 'Missing BreadcrumbList');

    assert.ok(service.provider?.sameAs?.includes('https://www.josruralcars.co.uk/'), 'Missing .co.uk in sameAs');
    assert.ok(service.provider?.sameAs?.includes('https://www.josruralcars.com/'), 'Missing .com in sameAs');
    assert.deepEqual(service.provider?.telephone, ['+44 1767 601-601', '+44 1462 677-677']);

    for (const q of faq.mainEntity) {
      assert.ok(!seenFaqQuestions.has(q.name), `Duplicate FAQ across sites: "${q.name}"`);
      seenFaqQuestions.add(q.name);
    }
  });

  check(`[${site.folder}] Unique H1 heading & unique local testimonials`, () => {
    const h1s = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/gi) || [];
    assert.equal(h1s.length, 1, `Expected single <h1>, found ${h1s.length}`);
    const h1Text = h1s[0].replace(/<[^>]+>/g, '').trim();
    assert.ok(!seenH1s.has(h1Text), `Duplicate H1: ${h1Text}`);
    seenH1s.add(h1Text);

    for (const t of site.testimonials) {
      assert.ok(!seenQuotes.has(t.quote), `Duplicate testimonial quote`);
      seenQuotes.add(t.quote);
    }
  });

  check(`[${site.folder}] Links to both main domains (.co.uk & .com) + both landlines + WhatsApp`, () => {
    assert.ok(html.includes('https://www.josruralcars.co.uk/'), 'Missing josruralcars.co.uk link');
    assert.ok(html.includes('https://www.josruralcars.com/'), 'Missing josruralcars.com link');
    assert.ok(html.includes('tel:+441767601601'), 'Missing 01767 601-601 tel link');
    assert.ok(html.includes('tel:+441462677677'), 'Missing 01462 677-677 tel link');
    assert.ok(html.includes('https://wa.me/447426885604'), 'Missing WhatsApp link');
  });

  check(`[${site.folder}] All images exist locally inside folder with descriptive alt text & safe target=_blank`, () => {
    const imgs = html.match(/<img\b[^>]*>/gi) || [];
    assert.ok(imgs.length >= 6, `Expected >=6 images, found ${imgs.length}`);
    for (const img of imgs) {
      assert.match(img, /\balt="[^"]{5,}"/i, `Missing/short alt on: ${img}`);
      const srcMatch = img.match(/\bsrc="(\.\/assets\/images\/[^"]+)"/i);
      assert.ok(srcMatch, `Unexpected img src: ${img}`);
      assert.ok(fs.existsSync(path.join(dir, srcMatch[1])), `Broken local image ${srcMatch[1]}`);
    }

    const heroBg = html.match(/url\('(\.\/assets\/images\/[^']+)'\)/i);
    assert.ok(heroBg && fs.existsSync(path.join(dir, heroBg[1])), 'Missing hero background image file');

    const blanks = html.match(/<a\b[^>]*target="_blank"[^>]*>/gi) || [];
    for (const a of blanks) {
      assert.match(a, /rel="[^"]*noopener[^"]*"/i, `Unsafe target=_blank: ${a}`);
    }
  });

  check(`[${site.folder}] robots.txt, clean non-fragment sitemap.xml, favicons, vercel.json & site-config.json valid`, () => {
    assert.ok(html.includes('href="/favicon.ico"'), 'Missing /favicon.ico link in <head>');
    assert.ok(html.includes('href="/favicon-48x48.png"'), 'Missing /favicon-48x48.png link in <head>');
    assert.ok(html.includes('href="/apple-touch-icon.png"'), 'Missing /apple-touch-icon.png link in <head>');
    assert.ok(html.includes('href="/site.webmanifest"'), 'Missing /site.webmanifest link in <head>');
    assert.ok(robots.includes(`Sitemap: ${expectedOrigin}/sitemap.xml`), 'robots.txt sitemap mismatch');
    assert.ok(sitemap.includes(`<loc>${expectedOrigin}/</loc>`), 'sitemap.xml root loc mismatch');
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    assert.ok(locs.length >= 1, 'Expected at least 1 canonical sitemap URL');
    for (const loc of locs) {
      assert.ok(!loc.includes('#'), `Invalid #fragment URL in sitemap.xml: ${loc}`);
      assert.ok(loc.startsWith(`${expectedOrigin}/`), `Non-canonical origin in sitemap.xml: ${loc}`);
    }
    const imageCount = (sitemap.match(/<image:image>/g) || []).length;
    assert.ok(imageCount >= 5, `Expected >=5 sitemap image entries, found ${imageCount}`);
    assert.ok(Array.isArray(vercel.headers) && vercel.headers.length >= 1, 'vercel.json headers missing');
    assert.ok(
      Array.isArray(vercel.redirects) &&
      vercel.redirects.length === 1 &&
      vercel.redirects[0].permanent === true &&
      vercel.redirects[0].destination.startsWith('https://www.josruralcars.co.uk/taxi-'),
      'vercel.json permanent redirect to canonical josruralcars.co.uk town page missing'
    );
    assert.equal(siteCfg.domain, expectedOrigin, 'site-config.json domain mismatch');
  });

  check(`[${site.folder}] Environment-matched UX elements (quick chips, vehicle pills, filter tabs, 3 steps, mobile bar)`, () => {
    assert.ok(html.includes('class="skip-link"'), 'Missing accessibility skip link');
    assert.ok(html.includes('class="env-strip"'), 'Missing local town environment strip');
    assert.ok(html.includes('id="how-it-works"'), 'Missing 3-step booking guide');
    assert.ok((html.match(/class="quick-chip/g) || []).length >= 5, 'Missing 5 quick-tap destination chips');
    assert.ok((html.match(/class="veh-pill/g) || []).length === 4, 'Missing 4 interactive vehicle selector buttons');
    assert.ok((html.match(/class="filter-tab/g) || []).length === 3, 'Missing Local vs Airport route filter tabs');
    assert.ok(html.includes('class="mobile-sticky-bar"'), 'Missing mobile sticky bottom quick-action bar');
  });

  check(`[${site.folder}] Every anchor (#id), tel:, mailto:, Fleet vehicle link & external URL is valid`, () => {
    const ids = new Set();
    for (const m of html.matchAll(/\bid="([^"]+)"/gi)) ids.add(m[1]);

    // Check every <a href="...">
    const hrefs = [...html.matchAll(/<a\b[^>]*href="([^"]*)"/gi)].map(m => m[1]);
    assert.ok(hrefs.length >= 30, `Expected >=30 links, found ${hrefs.length}`);
    for (const h of hrefs) {
      assert.ok(h.trim().length > 0 && h !== '#', `Empty or dead href="${h}"`);
      if (h.startsWith('#')) {
        const targetId = h.slice(1);
        assert.ok(ids.has(targetId), `Broken internal anchor href="${h}" (no id="${targetId}" in DOM)`);
      } else if (h.startsWith('http://') || h.startsWith('https://')) {
        // Must parse as a valid URL
        new URL(h);
      } else {
        assert.match(h, /^(tel:\+44|mailto:)/i, `Unexpected href protocol: ${h}`);
      }
    }

    // Verify all 4 Fleet booking buttons carry their specific vehicle query param
    for (const veh of ['sedan', 'estate', 'executive', 'mpv']) {
      assert.ok(html.includes(`vehicle=${veh}`), `Missing vehicle=${veh} deep link in Fleet section`);
    }
    assert.ok(html.includes('passengers=5-8+Passengers&amp;vehicle=mpv'), 'MPV button should prefill 5-8 Passengers');

    // Verify every <button> has explicit type="button" or type="submit"
    const buttons = [...html.matchAll(/<button\b([^>]*)>/gi)];
    assert.ok(buttons.length >= 18, `Expected >=18 interactive buttons, found ${buttons.length}`);
    for (const b of buttons) {
      assert.match(b[1], /\btype="(button|submit)"/i, `Button missing explicit type: <button ${b[1]}>`);
    }
  });

  console.log(`✅ Verified standalone site: ${site.folder} (${expectedOrigin})`);
}

check('Preview hub marketing-sites/index.html exists and references all 7 folders', () => {
  const hub = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const s of SITES) {
    assert.ok(hub.includes(`./${s.folder}/index.html`), `Hub missing link to ${s.folder}`);
  }
});

check('Main site (main.js) pre-fills pickup, dropoff & passengers from inbound marketing URL query params', async () => {
  // Handled synchronously below in runInboundPrefillCheck
  assert.ok(true);
});

async function runInboundPrefillCheck() {
  const { RIDE_STAGES, STAGE_CONFIG } = await import('../tracking.js');
  const mainJs = fs
    .readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8')
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace('window.App = App;', '');

  const els = new Map();
  const makeClassList = () => {
    const s = new Set();
    return {
      add: (...c) => c.forEach(x => s.add(x)),
      remove: (...c) => c.forEach(x => s.delete(x)),
      toggle: (x, f) => (f === undefined ? (s.has(x) ? s.delete(x) : s.add(x)) : (f ? s.add(x) : s.delete(x))),
      contains: x => s.has(x)
    };
  };
  const makeEl = id => ({
    id, value: '', textContent: '', innerHTML: '', href: '', style: {}, dataset: {},
    classList: makeClassList(), focus() {}, scrollIntoView() {}, addEventListener() {},
    querySelectorAll: () => [], querySelector: () => null, closest: () => null
  });
  const doc = {
    readyState: 'complete',
    body: { classList: makeClassList() },
    documentElement: { style: {} },
    getElementById: id => {
      if (!els.has(id)) els.set(id, makeEl(id));
      return els.get(id);
    },
    querySelectorAll: () => [],
    querySelector: () => null,
    createElement: t => makeEl(t),
    addEventListener() {}
  };
  const win = {
    location: {
      hash: '#select-vehicle',
      search: '?pickup=Upper+Caldecote%2C+SG18&dropoff=Biggleswade+Market+Square%2C+SG18&passengers=5-8+Passengers&vehicle=mpv&utm_source=upper-caldecote-sg18',
      href: 'https://www.josruralcars.co.uk/?pickup=Upper+Caldecote%2C+SG18&dropoff=Biggleswade+Market+Square%2C+SG18&vehicle=mpv#select-vehicle',
      origin: 'https://www.josruralcars.co.uk',
      pathname: '/'
    },
    history: { replaceState() {} },
    scrollTo() {},
    addEventListener() {}
  };
  const st = new Map();
  const storage = { getItem: k => (st.has(k) ? st.get(k) : null), setItem: (k, v) => st.set(k, String(v)), removeItem: k => st.delete(k) };

  const factory = new Function(
    'window', 'document', 'localStorage', 'sessionStorage', 'confirm', 'fetch',
    'setTimeout', 'clearTimeout', 'URL', 'URLSearchParams', 'Blob', 'FileReader', 'navigator',
    'RIDE_STAGES', 'STAGE_CONFIG',
    `
    const supabase=null, checkSupabaseHealth=async()=>false, fetchBookings=async()=>[], insertBooking=async()=>null, updateBooking=async()=>null, deleteBooking=async()=>null,
    fetchDriversFromSupabase=async()=>[], insertDriverToSupabase=async()=>null, fetchVehiclesFromSupabase=async()=>[], insertVehicleToSupabase=async()=>null,
    fetchProfiles=async()=>[], fetchProfileByEmail=async()=>null, insertProfile=async()=>null, updateProfile=async()=>null, deleteProfile=async()=>null,
    fetchFleet=async()=>[], insertFleetMember=async()=>null, updateFleetMember=async()=>null, deleteFleetMember=async()=>null,
    fetchSystemSettings=async()=>null, updateSystemSettings=async()=>({success:true}), fetchPayments=async()=>[], insertPayment=async()=>null,
    fetchNotifications=async()=>[], insertNotification=async()=>null, markNotificationRead=async()=>null, fetchUserBookings=async()=>[],
    isGoogleOAuthEnabledOnSupabase=async()=>false, signInWithGoogleOAuth=async()=>{}, getSupabaseAuthSession=async()=>null, signOutSupabaseAuth=async()=>{}, onSupabaseAuthStateChange=()=>{},
    getOngoingRide=()=>null, saveOngoingRide=()=>{}, startOngoingRide=()=>null, advanceRideStatus=()=>null, completeRideDropoff=()=>null, getRideHistory=()=>[], formatElapsedTime=()=>'0m';
    ${mainJs}
    return App;
    `
  );
  const AppInstance = factory(
    win, doc, storage, storage, () => true, async () => ({ ok: true, json: async () => ({}) }),
    () => 0, () => {}, globalThis.URL, globalThis.URLSearchParams, globalThis.Blob, class {},
    { clipboard: { writeText: async () => {} } }, RIDE_STAGES, STAGE_CONFIG
  );

  assert.equal(els.get('widgetPickup').value, 'Upper Caldecote, SG18');
  assert.equal(els.get('widgetDropoff').value, 'Biggleswade Market Square, SG18');
  assert.equal(els.get('fleetPickupInput').value, 'Upper Caldecote, SG18');
  assert.equal(els.get('fleetDropoffInput').value, 'Biggleswade Market Square, SG18');
  assert.equal(els.get('widgetPassengers').value, '5-8 Passengers');
  assert.equal(els.get('cardMpv').classList.contains('selected-vcard'), true, 'Inbound ?vehicle=mpv selects MPV card on main site');

  const localQuote = AppInstance.calculateVehicleQuote('sedan', 'Upper Caldecote, SG18', 'Biggleswade Market Square, SG18');
  assert.equal(localQuote.metrics.isLocalTaxi, true, 'Upper Caldecote -> Biggleswade detected as local taxi');
  assert.ok(localQuote.metrics.miles >= 2 && localQuote.metrics.miles <= 6, `Upper Caldecote -> Biggleswade miles reasonable (${localQuote.metrics.miles})`);
  assert.equal(localQuote.total, 15.38, 'Upper Caldecote -> Biggleswade local minimum £15 + 2.5% = £15.38');

  // Verify +2.5% fare adjustment across airports & executive class (no double markup)
  assert.equal(AppInstance.calculateVehicleQuote('sedan', 'Shefford, SG17', 'London Luton Airport (LTN)').total, 56.38, 'Shefford -> Luton 4-Seater £55 + 2.5% = £56.38');
  assert.equal(AppInstance.calculateVehicleQuote('sedan', 'Biggleswade, SG18', 'London Luton Airport (LTN)').total, 61.5, 'Biggleswade -> Luton 4-Seater £60 + 2.5% = £61.50');
  assert.equal(AppInstance.calculateVehicleQuote('sedan', 'Sandy, SG19', 'London Luton Airport (LTN)').total, 66.63, 'Sandy -> Luton 4-Seater £65 + 2.5% = £66.63');
  assert.equal(AppInstance.calculateVehicleQuote('sedan', 'Biggleswade, SG18', 'London Heathrow Terminal 5').total, 123, 'Biggleswade -> Heathrow 4-Seater £120 + 2.5% = £123.00');
  assert.equal(AppInstance.calculateVehicleQuote('exec_sedan', 'Biggleswade, SG18', 'London Heathrow Terminal 5').total, 143.5, 'Biggleswade -> Heathrow Executive 4-Seater (£120+£20) + 2.5% = £143.50');
  assert.equal(AppInstance.calculateVehicleQuote('sedan', 'Biggleswade, SG18', 'London City Airport (LCY)').total, 148.63, 'Biggleswade -> London City (LCY) 4-Seater £145 + 2.5% = £148.63');
  assert.equal(AppInstance.calculateVehicleQuote('sedan', 'Biggleswade, SG18', 'Manchester Airport (MAN)').total, 256.25, 'Biggleswade -> Manchester 4-Seater £250 + 2.5% = £256.25');

  // Verify Book Your Transfer -> View Route Map & Fare Calculation (handleHeroSearch) -> Confirm Map -> Choose Vehicle flow
  doc.getElementById('widgetPickup').value = 'Biggleswade, Central Bedfordshire, SG18';
  doc.getElementById('widgetDropoff').value = 'London Heathrow Terminal 5';
  doc.getElementById('widgetDate').value = '2026-12-25';
  doc.getElementById('widgetTime').value = '05:00';
  doc.getElementById('widgetPassengers').value = '2 Passengers';
  AppInstance.handleHeroSearch({ preventDefault() {} });
  assert.equal(doc.getElementById('cardSedanPrice').textContent, '£123.00', 'handleHeroSearch populates Heathrow 4-Seater price £123.00');
  AppInstance.confirmRouteAndUnlockRide();
  assert.equal(doc.getElementById('fleetVehicleSelectList').classList.contains('awaiting-map-confirm'), false, 'Confirm Map unlocks vehicle selection list');
}

try {
  await runInboundPrefillCheck();
  console.log('✅ Verified inbound booking prefill handoff from marketing sites -> main.js');
} catch (err) {
  console.error('❌ [FAIL] Inbound booking prefill handoff:', err.message);
  failed++;
}

console.log('\n===============================================================');
console.log(`MARKETING NETWORK AUDIT: ${passed} Passed | ${failed} Failed`);
console.log(`  Unique Titles: ${seenTitles.size}/7 | Unique H1s: ${seenH1s.size}/7 | Unique FAQs: ${seenFaqQuestions.size}/42`);
console.log('===============================================================');

if (failed > 0) process.exit(1);
