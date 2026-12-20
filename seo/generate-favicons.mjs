/**
 * Generates Google-Search-compliant browser tab logos (favicons) & web manifest icons
 * from assets/images/logo.png into target directories (main public/ + all 7 town websites).
 *
 * Outputs:
 *   - favicon.ico         (multi-size binary ICO: 16x16, 32x32, 48x48)
 *   - favicon-32x32.png
 *   - favicon-48x48.png   (Google Search minimum multiple of 48px)
 *   - favicon-96x96.png   (Google Search high-DPI favicon)
 *   - favicon-192x192.png (Android / Google Discover / PWA)
 *   - apple-touch-icon.png (180x180 iOS Safari tab & home screen)
 *
 * Run standalone for main website: node seo/generate-favicons.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const sourceLogo = path.join(repoRoot, 'assets', 'images', 'logo.png');

export const FAVICON_PNG_SPECS = [
  { file: 'favicon-16x16.png', size: 16, keep: false },
  { file: 'favicon-32x32.png', size: 32, keep: true },
  { file: 'favicon-48x48.png', size: 48, keep: true },
  { file: 'favicon-96x96.png', size: 96, keep: true },
  { file: 'apple-touch-icon.png', size: 180, keep: true },
  { file: 'favicon-192x192.png', size: 192, keep: true },
  { file: 'favicon-512x512.png', size: 512, keep: true }
];

/**
 * Packs PNG buffers into a valid standard multi-resolution .ico file (PNG-in-ICO format).
 * Supported natively by Chrome, Edge, Firefox, Safari, Windows, and Googlebot Favicon crawler.
 */
function buildIcoFromPngs(entries) {
  const count = entries.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + count * dirEntrySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type 1 = ICO
  header.writeUInt16LE(count, 4);

  const dirBuffers = [];
  const dataBuffers = [];

  for (const { size, buf } of entries) {
    const dir = Buffer.alloc(dirEntrySize);
    dir.writeUInt8(size >= 256 ? 0 : size, 0); // Width
    dir.writeUInt8(size >= 256 ? 0 : size, 1); // Height
    dir.writeUInt8(0, 2); // Color palette
    dir.writeUInt8(0, 3); // Reserved
    dir.writeUInt16LE(1, 4); // Color planes
    dir.writeUInt16LE(32, 6); // Bits per pixel
    dir.writeUInt32LE(buf.length, 8); // Image size in bytes
    dir.writeUInt32LE(offset, 12); // Offset to PNG payload
    dirBuffers.push(dir);
    dataBuffers.push(buf);
    offset += buf.length;
  }

  return Buffer.concat([header, ...dirBuffers, ...dataBuffers]);
}

export function generateFaviconFiles(targetDir) {
  if (!fs.existsSync(sourceLogo)) {
    throw new Error(`Missing source logo at ${sourceLogo}`);
  }
  fs.mkdirSync(targetDir, { recursive: true });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jrc-fav-'));
  try {
    const jobs = FAVICON_PNG_SPECS.map(spec => ({
      src: sourceLogo,
      dst: path.join(tmpDir, spec.file),
      size: spec.size
    }));

    const jobsFile = path.join(tmpDir, 'jobs.json');
    const psFile = path.join(tmpDir, 'resize.ps1');
    fs.writeFileSync(jobsFile, JSON.stringify(jobs), 'utf8');

    const psScript = [
      'param([string]$JobsPath)',
      'Add-Type -AssemblyName System.Drawing',
      '$jobs = Get-Content -Raw -Path $JobsPath | ConvertFrom-Json',
      'foreach ($j in $jobs) {',
      '  $img = [System.Drawing.Image]::FromFile($j.src)',
      '  $sz = [int]$j.size',
      '  $bmp = New-Object System.Drawing.Bitmap($sz, $sz, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)',
      '  $g = [System.Drawing.Graphics]::FromImage($bmp)',
      '  $g.Clear([System.Drawing.Color]::Transparent)',
      '  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic',
      '  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality',
      '  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality',
      '  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality',
      '  $g.DrawImage($img, 0, 0, $sz, $sz)',
      '  $bmp.Save($j.dst, [System.Drawing.Imaging.ImageFormat]::Png)',
      '  $g.Dispose(); $bmp.Dispose(); $img.Dispose()',
      '}'
    ].join('\r\n');
    fs.writeFileSync(psFile, psScript, 'utf8');

    execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psFile, '-JobsPath', jobsFile], {
      stdio: 'pipe'
    });

    // Build multi-resolution favicon.ico (16x16, 32x32, 48x48)
    const icoEntries = [16, 32, 48].map(size => {
      const spec = FAVICON_PNG_SPECS.find(s => s.size === size);
      return { size, buf: fs.readFileSync(path.join(tmpDir, spec.file)) };
    });
    const icoBuffer = buildIcoFromPngs(icoEntries);
    fs.writeFileSync(path.join(targetDir, 'favicon.ico'), icoBuffer);

    for (const spec of FAVICON_PNG_SPECS) {
      if (spec.keep) {
        fs.copyFileSync(path.join(tmpDir, spec.file), path.join(targetDir, spec.file));
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export function renderWebManifest({ name, shortName, themeColor = '#0b1630', backgroundColor = '#0b1630' }) {
  return (
    JSON.stringify(
      {
        name,
        short_name: shortName,
        start_url: '/',
        display: 'standalone',
        background_color: backgroundColor,
        theme_color: themeColor,
        icons: [
          { src: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
          { src: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
          { src: '/favicon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
          { src: '/favicon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      null,
      2
    ) + '\n'
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const publicDir = path.join(repoRoot, 'public');
  generateFaviconFiles(publicDir);
  fs.writeFileSync(
    path.join(publicDir, 'site.webmanifest'),
    renderWebManifest({
      name: "Jo's Rural Cars — Central Beds Taxi & Airport Transfers",
      shortName: "Jo's Rural Cars",
      themeColor: '#0b1630',
      backgroundColor: '#0b1630'
    }),
    'utf8'
  );
  console.log('✅ Generated multi-size favicons (favicon.ico + 32/48/96/180/192/512 PNGs) & site.webmanifest in public/');
}
