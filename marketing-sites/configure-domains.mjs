/**
 * 1-Command Domain Configurator for the 7 UK Standalone Marketing Websites.
 *
 * Usage:
 *   1) Edit marketing-sites/domains.json with your 7 real domains, then run:
 *        node marketing-sites/configure-domains.mjs
 *
 *   2) Or pass domains directly on the CLI:
 *        node marketing-sites/configure-domains.mjs \
 *          --set 01-london-heathrow=https://www.londonheathrowtaxis.co.uk \
 *          --set 02-luton-bedfordshire=https://www.lutonbedstaxis.co.uk
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAllMarketingSites } from './build-sites.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const domainsFile = path.join(__dirname, 'domains.json');

const config = JSON.parse(fs.readFileSync(domainsFile, 'utf8'));
const args = process.argv.slice(2);
let modified = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--set' && args[i + 1]) {
    const pair = args[++i];
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) {
      console.error(`Invalid --set format: "${pair}". Expected folder=https://domain`);
      process.exit(1);
    }
    const folder = pair.slice(0, eqIdx).trim();
    let url = pair.slice(eqIdx + 1).trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }
    if (!Object.prototype.hasOwnProperty.call(config.sites, folder)) {
      console.error(`Unknown site folder "${folder}". Valid keys: ${Object.keys(config.sites).join(', ')}`);
      process.exit(1);
    }
    config.sites[folder] = url;
    modified = true;
    console.log(`Updated ${folder} -> ${url}`);
  }
}

if (modified) {
  fs.writeFileSync(domainsFile, JSON.stringify(config, null, 2) + '\n', 'utf8');
}

buildAllMarketingSites();
console.log('✅ All canonical tags, hreflang, Open Graph, JSON-LD, robots.txt, sitemap.xml & cross-links updated!');
