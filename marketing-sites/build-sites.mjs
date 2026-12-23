/**
 * Generates all 7 standalone UK marketing & SEO websites inside marketing-sites/<folder>/
 * along with web-optimized self-contained images and the marketing-sites/index.html preview hub.
 *
 * Run: node marketing-sites/build-sites.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { BRAND_CONTACT, EXECUTIVE_TIERS, FLEET_TIERS, SITES } from './sites-data.mjs';
import { generateFaviconFiles, renderWebManifest } from '../seo/generate-favicons.mjs';
import {
  renderAppJs,
  renderIndexHtml,
  renderRobotsTxt,
  renderSiteConfigJson,
  renderSitemapXml,
  renderStylesCss,
  renderVercelJson
} from './template.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const sourceImagesDir = path.join(repoRoot, 'assets', 'images');
const domainsFile = path.join(__dirname, 'domains.json');

export function loadDomainsConfig() {
  return JSON.parse(fs.readFileSync(domainsFile, 'utf8'));
}

function buildOptimizedAssetCache(cacheDir) {
  fs.mkdirSync(cacheDir, { recursive: true });

  const neededImages = new Set(['logo.png']);
  for (const tier of [...FLEET_TIERS, ...EXECUTIVE_TIERS]) {
    neededImages.add(path.basename(tier.image));
  }
  for (const site of SITES) {
    neededImages.add(path.basename(site.heroImage));
  }

  const jobs = [];
  for (const fileName of neededImages) {
    const src = path.join(sourceImagesDir, fileName);
    const dst = path.join(cacheDir, fileName);
    if (!fs.existsSync(src)) {
      throw new Error(`Missing source image: ${src}`);
    }
    const maxWidth = fileName === 'logo.png' ? 256 : fileName.startsWith('car_') ? 760 : 1400;
    jobs.push({ src, dst, maxWidth, isPng: fileName.endsWith('.png') });
  }

  // Use Windows PowerShell System.Drawing for fast, crisp web resizing (zero npm deps needed)
  if (process.platform === 'win32') {
    const jobsFile = path.join(cacheDir, 'jobs.json');
    const psFile = path.join(cacheDir, 'optimize.ps1');
    fs.writeFileSync(jobsFile, JSON.stringify(jobs), 'utf8');
    const psScript = [
      'param([string]$JobsPath)',
      'Add-Type -AssemblyName System.Drawing',
      '$jobs = Get-Content -Raw -Path $JobsPath | ConvertFrom-Json',
      '$jpgCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }',
      'foreach ($j in $jobs) {',
      '  $img = [System.Drawing.Image]::FromFile($j.src)',
      '  $scale = [Math]::Min(1.0, ($j.maxWidth / [double]$img.Width))',
      '  $w = [int][Math]::Round($img.Width * $scale)',
      '  $h = [int][Math]::Round($img.Height * $scale)',
      '  $bmp = New-Object System.Drawing.Bitmap($w, $h)',
      '  $g = [System.Drawing.Graphics]::FromImage($bmp)',
      '  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic',
      '  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality',
      '  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality',
      '  $g.DrawImage($img, 0, 0, $w, $h)',
      '  if ($j.isPng) {',
      '    $bmp.Save($j.dst, [System.Drawing.Imaging.ImageFormat]::Png)',
      '  } else {',
      '    $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)',
      '    $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]80)',
      '    $bmp.Save($j.dst, $jpgCodec, $ep)',
      '    $ep.Dispose()',
      '  }',
      '  $g.Dispose(); $bmp.Dispose(); $img.Dispose()',
      '}'
    ].join('\r\n');
    fs.writeFileSync(psFile, psScript, 'utf8');

    try {
      execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psFile, '-JobsPath', jobsFile], {
        stdio: 'pipe'
      });
      return;
    } catch (err) {
      console.warn('Image optimization via System.Drawing failed, falling back to raw copy:', err.message);
    }
  }

  for (const job of jobs) {
    fs.copyFileSync(job.src, job.dst);
  }
}

function renderHubPreviewHtml(domainsConfig) {
  const cards = SITES.map((s, idx) => {
    const domain = domainsConfig.sites[s.folder];
    return `
      <article class="card">
        <div class="card-img" style="background-image:url('./${s.folder}/${s.heroImage.replace(/^\.\//, '')}')">
          <span class="badge">Site ${idx + 1} of 7 • ${s.geoRegion}</span>
        </div>
        <div class="card-body">
          <h2>${s.brandTitle}</h2>
          <p class="domain-line">Configured Domain: <code>${domain}</code></p>
          <p>${s.metaDescription}</p>
          <div class="meta-tags">
            <span>${s.routes.length} Fixed Routes</span>
            <span>${s.areas.length} Area Hubs</span>
            <span>${s.faqs.length} Unique FAQs</span>
          </div>
          <div class="actions">
            <a class="btn btn-gold" href="./${s.folder}/index.html">Preview Standalone Site →</a>
            <span class="folder-tag">folder: <code>marketing-sites/${s.folder}/</code></span>
          </div>
        </div>
      </article>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Jo's Rural Cars — 7 Dedicated Town Websites Hub</title>
  <link rel="icon" href="../public/favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="48x48" href="../public/favicon-48x48.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="../public/apple-touch-icon.png" />
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0a1426; color: #f8fafc; line-height: 1.5; }
    .wrap { width: min(1220px, 92%); margin: 0 auto; padding: 40px 0 64px; }
    header { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; flex-wrap: wrap; border-bottom: 1px solid rgba(255,255,255,0.12); padding-bottom: 24px; margin-bottom: 32px; }
    h1 { margin: 0 0 6px; font-size: clamp(1.6rem, 3vw, 2.3rem); color: #fde68a; }
    p.sub { margin: 0; color: #cbd5e1; max-width: 72ch; }
    .main-links { display: flex; gap: 10px; flex-wrap: wrap; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 22px; }
    .card { background: #11203d; border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; }
    .card-img { height: 155px; background-size: cover; background-position: center; padding: 12px; display: flex; align-items: flex-start; }
    .badge { background: rgba(7,16,34,0.85); color: #fde68a; padding: 4px 10px; border-radius: 999px; font-size: 0.76rem; font-weight: 700; }
    .card-body { padding: 18px; display: flex; flex-direction: column; gap: 10px; flex: 1; }
    .card-body h2 { margin: 0; font-size: 1.2rem; color: #fff; }
    .card-body p { margin: 0; font-size: 0.88rem; color: #cbd5e1; }
    .domain-line code { color: #93c5fd; font-size: 0.82rem; }
    .meta-tags { display: flex; gap: 8px; flex-wrap: wrap; font-size: 0.75rem; }
    .meta-tags span { background: rgba(255,255,255,0.08); padding: 3px 9px; border-radius: 999px; color: #e2e8f0; }
    .actions { margin-top: auto; padding-top: 8px; display: flex; flex-direction: column; gap: 6px; }
    .btn { display: inline-flex; justify-content: center; align-items: center; padding: 10px 14px; border-radius: 9px; font-weight: 700; text-decoration: none; font-size: 0.88rem; }
    .btn-gold { background: #deb13b; color: #0a1426; }
    .btn-outline { border: 1px solid rgba(255,255,255,0.28); color: #fff; }
    .folder-tag { font-size: 0.75rem; color: #94a3b8; }
    .cmd-box { margin-top: 36px; background: #071022; border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 18px 20px; }
    .cmd-box pre { margin: 8px 0 0; overflow-x: auto; color: #fde68a; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>Jo's Rural Cars — 7 Standalone Central Bedfordshire Town Websites</h1>
        <p class="sub">Ready-to-connect standalone websites for <strong>Sandy, Biggleswade, Shefford, Henlow, Chicksands, Arlesey &amp; Upper Caldecote</strong> — pre-configured with their exact <code>.com</code> domains and linked to <strong>josruralcars.co.uk</strong>, <strong>josruralcars.com</strong>, and landlines <strong>${BRAND_CONTACT.landline1Display}</strong> / <strong>${BRAND_CONTACT.landline2Display}</strong>.</p>
      </div>
      <div class="main-links">
        <a class="btn btn-gold" href="${domainsConfig.mainPrimaryUrl}/" target="_blank" rel="noopener noreferrer">josruralcars.co.uk</a>
        <a class="btn btn-outline" href="${domainsConfig.mainSecondaryUrl}/" target="_blank" rel="noopener noreferrer">josruralcars.com</a>
      </div>
    </header>

    <div class="grid">
      ${cards}
    </div>

    <div class="cmd-box">
      <strong>Updating to your 7 final place-name domains later:</strong>
      <pre>1. Edit marketing-sites/domains.json with your 7 real domains
2. Run: node marketing-sites/configure-domains.mjs
3. Deploy each marketing-sites/0X-... folder to its own domain on Vercel, Netlify, or static hosting.</pre>
    </div>
  </div>
</body>
</html>
`;
}

export function buildAllMarketingSites({ skipImageRebuild = false } = {}) {
  const domainsConfig = loadDomainsConfig();
  const cacheDir = path.join(__dirname, '.asset-cache');
  const faviconCacheDir = path.join(cacheDir, 'favicons');

  if (!skipImageRebuild || !fs.existsSync(cacheDir)) {
    buildOptimizedAssetCache(cacheDir);
  }
  generateFaviconFiles(faviconCacheDir);
  const faviconFileNames = fs.readdirSync(faviconCacheDir);

  const validFolders = new Set(SITES.map(s => s.folder));
  for (const entry of fs.readdirSync(__dirname, { withFileTypes: true })) {
    if (entry.isDirectory() && /^\d{2}-/.test(entry.name) && !validFolders.has(entry.name)) {
      fs.rmSync(path.join(__dirname, entry.name), { recursive: true, force: true });
    }
  }

  for (const site of SITES) {
    const siteDir = path.join(__dirname, site.folder);
    const imgDir = path.join(siteDir, 'assets', 'images');
    fs.rmSync(imgDir, { recursive: true, force: true });
    fs.mkdirSync(imgDir, { recursive: true });

    const domainUrl = domainsConfig.sites[site.folder];
    if (!domainUrl) {
      throw new Error(`Missing domain entry in domains.json for ${site.folder}`);
    }

    // Copy only the images used by this standalone site so every folder deploys independently
    const requiredImages = new Set([
      'logo.png',
      path.basename(site.heroImage),
      ...FLEET_TIERS.map(t => path.basename(t.image)),
      ...EXECUTIVE_TIERS.map(t => path.basename(t.image))
    ]);

    for (const imgName of requiredImages) {
      fs.copyFileSync(path.join(cacheDir, imgName), path.join(imgDir, imgName));
    }

    // Copy complete multi-size tab logo / Google Search favicon bundle to site root
    for (const favName of faviconFileNames) {
      fs.copyFileSync(path.join(faviconCacheDir, favName), path.join(siteDir, favName));
    }
    fs.writeFileSync(
      path.join(siteDir, 'site.webmanifest'),
      renderWebManifest({
        name: site.brandTitle,
        shortName: site.shortLabel,
        themeColor: site.theme.primary,
        backgroundColor: site.theme.primary
      }),
      'utf8'
    );

    fs.writeFileSync(path.join(siteDir, 'index.html'), renderIndexHtml(site, SITES, domainsConfig), 'utf8');
    fs.writeFileSync(path.join(siteDir, 'styles.css'), renderStylesCss(site), 'utf8');
    fs.writeFileSync(path.join(siteDir, 'app.js'), renderAppJs(), 'utf8');
    fs.writeFileSync(path.join(siteDir, 'robots.txt'), renderRobotsTxt(domainUrl), 'utf8');
    fs.writeFileSync(path.join(siteDir, 'sitemap.xml'), renderSitemapXml(site, domainUrl), 'utf8');
    fs.writeFileSync(path.join(siteDir, 'vercel.json'), renderVercelJson(domainUrl, site.folder), 'utf8');
    fs.writeFileSync(
      path.join(siteDir, 'site-config.json'),
      renderSiteConfigJson(site, domainUrl, domainsConfig),
      'utf8'
    );
  }

  // Write local preview hub
  fs.writeFileSync(path.join(__dirname, 'index.html'), renderHubPreviewHtml(domainsConfig), 'utf8');

  // Clean up temporary cache dir so we don't leave junk behind
  fs.rmSync(cacheDir, { recursive: true, force: true });

  console.log(`✅ Built all ${SITES.length} standalone UK marketing & SEO websites in marketing-sites/`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  buildAllMarketingSites();
}
