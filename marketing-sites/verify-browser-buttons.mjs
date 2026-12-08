/**
 * Real Headless Chrome End-to-End Button, Form, Image & Mobile Layout Verifier
 * Tests all 7 standalone town websites in marketing-sites/ using Chrome DevTools Protocol
 * with zero external npm dependencies (uses Node 24 native fetch + WebSocket).
 *
 * Run: node marketing-sites/verify-browser-buttons.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SITES } from './sites-data.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain'
};

function findChromePath() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  throw new Error('Could not find Chrome or Edge binary');
}

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const clean = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(rootDir, clean === '/' ? 'index.html' : clean);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
      });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function waitForDevTools(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const targets = await res.json();
        const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Timed out waiting for Chrome DevTools endpoint');
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    }
    return res.result?.value;
  }

  close() {
    try { this.ws.close(); } catch (_) {}
  }
}

async function runSiteQA(cdp, baseUrl, site) {
  const url = `${baseUrl}/${site.folder}/`;
  const errors = [];
  cdp.events = [];

  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  await cdp.send('Page.navigate', { url });
  // Wait for load + scripts + images
  await new Promise((r) => setTimeout(r, 900));

  for (const ev of cdp.events) {
    if (ev.method === 'Runtime.exceptionThrown') {
      errors.push(`Uncaught exception: ${ev.params?.exceptionDetails?.text}`);
    } else if (ev.method === 'Console.messageAdded' && ev.params?.message?.level === 'error') {
      errors.push(`Console error: ${ev.params?.message?.text}`);
    }
  }

  const desktopReport = await cdp.eval(`(async () => {
    const issues = [];

    // 1. Scroll to each <img> (triggers loading="lazy") and verify naturalWidth > 0
    const imgs = [...document.querySelectorAll('img')];
    for (const img of imgs) {
      if (!img.complete || img.naturalWidth === 0) {
        img.scrollIntoView({ behavior: 'instant', block: 'center' });
        await new Promise((res) => {
          if (img.complete && img.naturalWidth > 0) return res();
          img.addEventListener('load', res, { once: true });
          img.addEventListener('error', res, { once: true });
          setTimeout(res, 2000);
        });
      }
      if (!img.complete || img.naturalWidth === 0) {
        issues.push('Broken image: ' + img.getAttribute('src'));
      }
    }
    window.scrollTo(0, 0);

    // Check hero background image fetches 200
    const hero = document.querySelector('.hero');
    const bg = hero ? getComputedStyle(hero).backgroundImage : '';
    const m = bg.match(/url\\("([^"]+)"\\)/);
    if (!m) {
      issues.push('Hero background image missing');
    } else {
      const r = await fetch(m[1]);
      if (!r.ok) issues.push('Hero background HTTP ' + r.status + ': ' + m[1]);
    }

    // 2. Test all 1-tap quick-destination chips
    const chips = [...document.querySelectorAll('.quick-chip')];
    if (chips.length < 5) issues.push('Expected >=5 quick chips, got ' + chips.length);
    for (const chip of chips) {
      chip.click();
      if (!chip.classList.contains('active')) issues.push('Quick chip did not activate: ' + chip.textContent);
      const price = document.getElementById('fpEstimatedPrice').textContent.trim();
      if (!/^£\\d+$/.test(price)) issues.push('Quick chip price invalid: ' + price);
    }

    // 3. Test all 4 vehicle selector buttons
    const baseSaloonPrice = Number(document.getElementById('fpEstimatedPrice').textContent.replace(/[^0-9]/g, ''));
    const vehPills = [...document.querySelectorAll('.veh-pill')];
    if (vehPills.length !== 4) issues.push('Expected 4 vehicle pills, got ' + vehPills.length);
    const seenPrices = {};
    for (const vp of vehPills) {
      vp.click();
      const key = vp.getAttribute('data-vehicle');
      if (vp.getAttribute('aria-pressed') !== 'true') issues.push('Vehicle pill aria-pressed not true: ' + key);
      seenPrices[key] = Number(document.getElementById('fpEstimatedPrice').textContent.replace(/[^0-9]/g, ''));
    }
    if (!(seenPrices.sedan <= seenPrices.estate && seenPrices.estate <= seenPrices.executive && seenPrices.executive <= seenPrices.mpv)) {
      issues.push('Vehicle fare progression unexpected: ' + JSON.stringify(seenPrices));
    }

    // 4. Test passengers = 5-8 auto-switches to MPV
    document.querySelector('.veh-pill[data-vehicle="sedan"]').click();
    const paxSel = document.getElementById('quotePassengers');
    paxSel.value = '5-8 Passengers';
    paxSel.dispatchEvent(new Event('change', { bubbles: true }));
    if (document.getElementById('quoteVehicle').value !== 'mpv') {
      issues.push('5-8 Passengers did not auto-select MPV');
    }

    // 5. Test custom typing clears stale preset price -> "Live Map"
    const dropIn = document.getElementById('quoteDropoff');
    dropIn.value = 'Manchester Airport';
    dropIn.dispatchEvent(new Event('input', { bubbles: true }));
    if (document.getElementById('quickRouteSelect').value !== 'custom') {
      issues.push('Manual dropoff input did not switch routeSelect to custom');
    }
    if (document.getElementById('fpEstimatedPrice').textContent.trim() !== 'Live Map') {
      issues.push('Manual dropoff input left stale fare: ' + document.getElementById('fpEstimatedPrice').textContent);
    }

    // 6. Test form submit handoff URL
    chips[0].click();
    document.querySelector('.veh-pill[data-vehicle="executive"]').click();
    let capturedUrl = null;
    const origOpen = window.open;
    window.open = (u) => { capturedUrl = u; return {}; };
    document.getElementById('corridorQuoteForm').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    window.open = origOpen;
    if (!capturedUrl || !capturedUrl.startsWith('https://www.josruralcars.co.uk/?') || !capturedUrl.includes('vehicle=executive') || !capturedUrl.endsWith('#select-vehicle')) {
      issues.push('Form submit handoff URL malformed: ' + capturedUrl);
    }

    // 7. Test Local / Airport / All route filter tabs
    const allRows = [...document.querySelectorAll('#faresTable tbody tr')];
    document.querySelector('.filter-tab[data-filter="local"]').click();
    const localVisible = allRows.filter((r) => !r.classList.contains('is-hidden')).length;
    document.querySelector('.filter-tab[data-filter="airport"]').click();
    const airportVisible = allRows.filter((r) => !r.classList.contains('is-hidden')).length;
    document.querySelector('.filter-tab[data-filter="all"]').click();
    const allVisible = allRows.filter((r) => !r.classList.contains('is-hidden')).length;
    if (localVisible === 0 || airportVisible === 0 || allVisible !== allRows.length || localVisible + airportVisible !== allVisible) {
      issues.push('Route filter counts invalid: local=' + localVisible + ', airport=' + airportVisible + ', all=' + allVisible);
    }

    // 8. Test every FAQ accordion button toggles open/closed
    const faqBtns = [...document.querySelectorAll('.faq-trigger')];
    if (faqBtns.length !== 6) issues.push('Expected 6 FAQs, got ' + faqBtns.length);
    for (let i = 1; i < faqBtns.length; i++) {
      faqBtns[i].click();
      if (faqBtns[i].getAttribute('aria-expanded') !== 'true') {
        issues.push('FAQ #' + (i + 1) + ' did not expand on click');
      }
    }

    // 9. Verify all internal #id links point to existing elements
    for (const a of document.querySelectorAll('a[href^="#"]')) {
      const id = a.getAttribute('href').slice(1);
      if (!document.getElementById(id)) issues.push('Missing anchor target #' + id);
    }

    return { issues, imgCount: imgs.length, chipCount: chips.length, faqCount: faqBtns.length, capturedUrl };
  })()`);

  // 10. Mobile viewport (390x844) checks: overflow, hamburger drawer, sticky bottom bar
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });
  await new Promise((r) => setTimeout(r, 200));

  const mobileReport = await cdp.eval(`(() => {
    const issues = [];
    const overflow = document.documentElement.scrollWidth - window.innerWidth;
    if (overflow > 2) issues.push('Mobile horizontal overflow: ' + overflow + 'px');

    const toggle = document.getElementById('mobileToggle');
    const drawer = document.getElementById('mobileDrawer');
    toggle.click();
    if (!drawer.classList.contains('open')) issues.push('Mobile menu drawer did not open');
    const firstDrawerLink = drawer.querySelector('a');
    firstDrawerLink.click();
    if (drawer.classList.contains('open')) issues.push('Mobile menu drawer did not close on link click');

    const sticky = document.querySelector('.mobile-sticky-bar');
    if (!sticky || getComputedStyle(sticky).display === 'none') {
      issues.push('Mobile sticky bottom bar not visible at 390px');
    }
    return { issues, overflow };
  })()`);

  const allIssues = [...errors, ...desktopReport.issues, ...mobileReport.issues];
  return {
    folder: site.folder,
    passed: allIssues.length === 0,
    issues: allIssues,
    imgCount: desktopReport.imgCount,
    chipCount: desktopReport.chipCount,
    faqCount: desktopReport.faqCount,
    mobileOverflow: mobileReport.overflow
  };
}

async function main() {
  const chromePath = findChromePath();
  const { server, port: httpPort } = await startStaticServer(__dirname);
  const debugPort = 9222 + Math.floor(Math.random() * 500);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jos-chrome-qa-'));

  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      'about:blank'
    ],
    { stdio: 'ignore' }
  );

  let cdp;
  let failCount = 0;

  try {
    const wsUrl = await waitForDevTools(debugPort);
    cdp = new CDPClient(wsUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Console.enable');

    console.log('===============================================================');
    console.log("   REAL CHROME E2E BUTTON & UX AUDIT — ALL 7 TOWN WEBSITES     ");
    console.log('===============================================================\n');

    for (const site of SITES) {
      const res = await runSiteQA(cdp, `http://127.0.0.1:${httpPort}`, site);
      if (res.passed) {
        console.log(
          `✅ [PASS] ${res.folder.padEnd(18)} | ${res.imgCount} imgs OK | ${res.chipCount} chips | 4 vehicles | 3 filters | ${res.faqCount} FAQs | mobile overflow ${res.mobileOverflow}px`
        );
      } else {
        failCount++;
        console.error(`❌ [FAIL] ${res.folder}:`);
        for (const iss of res.issues) console.error(`   - ${iss}`);
      }
    }

    console.log('\n===============================================================');
    console.log(`CHROME E2E RESULT: ${SITES.length - failCount}/7 Websites Passed | ${failCount} Failed`);
    console.log('===============================================================');
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill('SIGTERM'); } catch (_) {}
    server.close();
    setTimeout(() => {
      try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
    }, 300);
  }

  if (failCount > 0) process.exit(1);
}

main().catch((err) => {
  console.error('Fatal Chrome QA error:', err);
  process.exit(1);
});
