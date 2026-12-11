/**
 * Generates a verified, deduplicated 500-Keyword Google SEO Master Database
 * for Jo's Rural Cars across:
 *   - www.josruralcars.co.uk & www.josruralcars.com (Main Hub)
 *   - www.josruralcarssandy.com          (Sandy, SG19)
 *   - www.josruralcarsbiggleswade.com    (Biggleswade, SG18)
 *   - www.josruralcarsshefford.com       (Shefford, SG17)
 *   - www.josruralcarshenlow.com         (Henlow & Champneys, SG16)
 *   - www.josruralcarschicksands.com     (Chicksands & MOD, SG17)
 *   - www.josruralcarsarlesey.com        (Arlesey & Fairfield, SG15)
 *   - www.josruralcarsuppercaldecote.com (Upper Caldecote & Northill, SG18)
 *
 * Outputs:
 *   - seo/500-google-seo-keywords.json
 *   - seo/500-google-seo-keywords.csv
 *   - seo/500-google-seo-keywords.md
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TOWN_CLUSTERS = [
  {
    cluster: 'Sandy (SG19) Local & Station',
    folder: '01-sandy',
    domain: 'www.josruralcarssandy.com',
    town: 'Sandy',
    postcode: 'SG19',
    landline: '01767 601-601',
    baseTerms: [
      'taxi Sandy', 'Sandy taxi', 'Sandy taxis', 'taxis in Sandy', 'taxi near me Sandy',
      'Sandy taxi number', 'Sandy cab', 'Sandy cabs', 'private hire Sandy', 'minicab Sandy',
      '24 hour taxi Sandy', 'cheap taxi Sandy', 'reliable taxi Sandy', 'executive car Sandy',
      'taxi Sandy SG19', 'SG19 taxi', 'Sandy Bedfordshire taxi', 'Sandy Central Bedfordshire taxi',
      'Sandy railway station taxi', 'taxi from Sandy station', 'Sandy station cab',
      'Sandy station to Biggleswade taxi', 'Sandy to Biggleswade taxi', 'Sandy to Potton taxi',
      'Sandy to Bedford taxi', 'Sandy to Bedford hospital taxi', 'Sandy to Cambridge taxi',
      'Sandy to Addenbrookes hospital taxi', 'Sandy to St Neots taxi', 'Sandy to Hitchin taxi',
      'Beeston Sandy taxi', 'Beeston SG19 taxi', 'Seddington taxi', 'Girtford taxi',
      'Blunham taxi', 'Moggerhanger taxi', 'Moggerhanger Park taxi', 'Tempsford taxi',
      'Everton Bedfordshire taxi', 'Gamlingay taxi', 'RSPB The Lodge Sandy taxi',
      'Sandy Market Square taxi', 'Sandye Place taxi', 'Sandy to Luton airport taxi',
      'Sandy to Heathrow airport taxi', 'Sandy to Stansted airport taxi', 'Sandy to Gatwick airport taxi',
      'Sandy to Birmingham airport taxi', 'Sandy airport transfer', 'Sandy 8 seater taxi',
      'Sandy minibus hire with driver', 'Sandy wedding car taxi', 'Sandy chauffeur service',
      'Jos Rural Cars Sandy', '01767 601-601 Sandy taxi'
    ]
  },
  {
    cluster: 'Biggleswade (SG18) Local & Station',
    folder: '02-biggleswade',
    domain: 'www.josruralcarsbiggleswade.com',
    town: 'Biggleswade',
    postcode: 'SG18',
    landline: '01767 601-601',
    baseTerms: [
      'taxi Biggleswade', 'Biggleswade taxi', 'Biggleswade taxis', 'taxis in Biggleswade',
      'taxi near me Biggleswade', 'Biggleswade taxi number', 'Biggleswade cab', 'Biggleswade cabs',
      'private hire Biggleswade', 'minicab Biggleswade', '24 hour taxi Biggleswade',
      'cheap taxi Biggleswade', 'executive taxi Biggleswade', 'chauffeur Biggleswade',
      'taxi Biggleswade SG18', 'SG18 taxi', 'Biggleswade Bedfordshire taxi',
      'Biggleswade railway station taxi', 'taxi from Biggleswade station', 'Biggleswade station cab',
      'Biggleswade Market Square taxi', 'Kings Reach Biggleswade taxi', 'A1 Retail Park Biggleswade taxi',
      'Stratton Business Park taxi', 'Shortmead Street Biggleswade taxi', 'London Road Biggleswade taxi',
      'Shuttleworth House taxi', 'Shuttleworth airshow taxi', 'Old Warden taxi', 'Jordans Mill taxi',
      'Langford Bedfordshire taxi', 'Dunton Bedfordshire taxi', 'Sutton Bedfordshire taxi',
      'Eyeworth taxi', 'Wrestlingworth taxi', 'Biggleswade to Sandy taxi', 'Biggleswade to Potton taxi',
      'Biggleswade to Shefford taxi', 'Biggleswade to Hitchin taxi', 'Biggleswade to Bedford taxi',
      'Biggleswade to Cambridge taxi', 'Biggleswade to Lister Hospital taxi',
      'Biggleswade to Luton airport taxi', 'Biggleswade to Heathrow airport taxi',
      'Biggleswade to Stansted airport taxi', 'Biggleswade to Gatwick airport taxi',
      'Biggleswade to Birmingham airport taxi', 'Biggleswade to London City airport taxi',
      'Biggleswade airport transfers', 'Biggleswade 8 seater taxi', 'Biggleswade 7 seater taxi',
      'Biggleswade minibus taxi', 'Biggleswade corporate taxi', 'Jos Rural Cars Biggleswade',
      '01767 601-601 Biggleswade taxi'
    ]
  },
  {
    cluster: 'Shefford (SG17) Local & Villages',
    folder: '03-shefford',
    domain: 'www.josruralcarsshefford.com',
    town: 'Shefford',
    postcode: 'SG17',
    landline: '01462 667-667',
    baseTerms: [
      'taxi Shefford', 'Shefford taxi', 'Shefford taxis', 'taxis in Shefford',
      'taxi near me Shefford', 'Shefford taxi number', 'Shefford cab', 'Shefford cabs',
      'private hire Shefford', 'minicab Shefford', '24 hour taxi Shefford', 'local taxi Shefford',
      'taxi Shefford SG17', 'SG17 taxi', 'Shefford Bedfordshire taxi', 'Shefford High Street taxi',
      'Campton taxi', 'Campton SG17 taxi', 'Clifton Bedfordshire taxi', 'Meppershall taxi',
      'Stanford Bedfordshire taxi', 'Southill taxi', 'Southill Park wedding taxi', 'Broom SG18 taxi',
      'Haynes Bedfordshire taxi', 'Haynes Park wedding taxi', 'Deadmans Cross taxi',
      'Shefford to Arlesey station taxi', 'Shefford to Biggleswade station taxi',
      'Shefford to Flitwick station taxi', 'Shefford to Hitchin taxi', 'Shefford to Bedford taxi',
      'Shefford to Lister Hospital taxi', 'Shefford to Bedford Hospital taxi',
      'Shefford to Luton airport taxi', 'Shefford to Heathrow airport taxi',
      'Shefford to Stansted airport taxi', 'Shefford to Gatwick airport taxi',
      'Shefford to Birmingham airport taxi', 'Shefford airport transfers',
      'Campton to Luton airport taxi', 'Clifton to Luton airport taxi',
      'Meppershall to Luton airport taxi', 'Shefford 8 seater taxi', 'Shefford MPV taxi',
      'Shefford executive car', 'Shefford chauffeur', 'Shefford school run taxi',
      'Jos Rural Cars Shefford', '01462 667-667 Shefford taxi'
    ]
  },
  {
    cluster: 'Henlow (SG16) & Champneys Spa',
    folder: '04-henlow',
    domain: 'www.josruralcarshenlow.com',
    town: 'Henlow',
    postcode: 'SG16',
    landline: '01462 667-667',
    baseTerms: [
      'taxi Henlow', 'Henlow taxi', 'Henlow taxis', 'taxis in Henlow', 'taxi near me Henlow',
      'Henlow taxi number', 'Henlow cab', 'Henlow cabs', 'private hire Henlow', 'minicab Henlow',
      '24 hour taxi Henlow', 'taxi Henlow SG16', 'SG16 taxi', 'Henlow Bedfordshire taxi',
      'Henlow Camp taxi', 'RAF Henlow taxi', 'Henlow Village taxi', 'Champneys Henlow taxi',
      'taxi to Champneys Henlow', 'Champneys Henlow chauffeur', 'Champneys Henlow to Arlesey station',
      'Champneys Henlow to Hitchin station', 'Champneys Henlow to Heathrow taxi',
      'Champneys Henlow to Luton airport', 'Champneys Henlow to London taxi',
      'Champneys Henlow 8 seater MPV', 'Lower Stondon taxi', 'Lower Stondon SG16 taxi',
      'Upper Stondon taxi', 'Stondon taxi', 'Mount Pleasant Golf Club taxi', 'Shillington taxi',
      'Pirton taxi', 'Henlow to Arlesey station taxi', 'Henlow to Hitchin taxi',
      'Henlow to Letchworth taxi', 'Henlow to Biggleswade taxi', 'Henlow to Shefford taxi',
      'Henlow to Lister Hospital taxi', 'Henlow to Luton airport taxi',
      'Henlow to Stansted airport taxi', 'Henlow to Heathrow airport taxi',
      'Henlow to Gatwick airport taxi', 'Henlow to Birmingham airport taxi',
      'Lower Stondon to Luton airport taxi', 'Lower Stondon to Arlesey station taxi',
      'Lower Stondon to Heathrow taxi', 'Henlow airport transfers', 'Henlow 8 seater taxi',
      'Henlow executive car', 'Henlow luxury Mercedes taxi', 'Jos Rural Cars Henlow',
      '01462 667-667 Henlow taxi'
    ]
  },
  {
    cluster: 'Chicksands (SG17) & MOD Hub',
    folder: '05-chicksands',
    domain: 'www.josruralcarschicksands.com',
    town: 'Chicksands',
    postcode: 'SG17',
    landline: '01462 667-667',
    baseTerms: [
      'taxi Chicksands', 'Chicksands taxi', 'Chicksands taxis', 'taxis in Chicksands',
      'taxi near me Chicksands', 'Chicksands taxi number', 'Chicksands cab',
      'private hire Chicksands', '24 hour taxi Chicksands', 'Chicksands SG17 taxi',
      'MOD Chicksands taxi', 'taxi to MOD Chicksands', 'MOD Chicksands airport transfer',
      'MOD Chicksands to Heathrow taxi', 'MOD Chicksands to Luton airport taxi',
      'MOD Chicksands to Flitwick station', 'MOD Chicksands to Arlesey station',
      'MOD Chicksands to Bedford station', 'Priory House Chicksands taxi',
      'Central Bedfordshire Council Chicksands taxi', 'Chicksands Priory taxi',
      'Chicksands Bike Park taxi', 'Rowney Warren taxi', 'Beadlow taxi', 'Clophill taxi',
      'Clophill MK45 taxi', 'Silsoe taxi', 'Wrest Park Silsoe taxi', 'Wrest Park wedding taxi',
      'Chicksands to Shefford taxi', 'Chicksands to Ampthill taxi', 'Chicksands to Hitchin taxi',
      'Chicksands to Stansted airport taxi', 'Chicksands to Gatwick airport taxi',
      'Chicksands to Birmingham airport taxi', 'Chicksands airport transfers',
      'Chicksands executive car', 'Chicksands corporate taxi', 'Chicksands 8 seater MPV',
      'Chicksands estate car taxi', 'DBS vetted taxi Chicksands', 'Jos Rural Cars Chicksands',
      '01462 667-667 Chicksands taxi'
    ]
  },
  {
    cluster: 'Arlesey (SG15) Station & Fairfield',
    folder: '06-arlesey',
    domain: 'www.josruralcarsarlesey.com',
    town: 'Arlesey',
    postcode: 'SG15',
    landline: '01462 667-667',
    baseTerms: [
      'taxi Arlesey', 'Arlesey taxi', 'Arlesey taxis', 'taxis in Arlesey', 'taxi near me Arlesey',
      'Arlesey taxi number', 'Arlesey cab', 'Arlesey cabs', 'private hire Arlesey',
      'minicab Arlesey', '24 hour taxi Arlesey', 'taxi Arlesey SG15', 'SG15 taxi',
      'Arlesey Bedfordshire taxi', 'Arlesey railway station taxi', 'taxi from Arlesey station',
      'Arlesey station cab', 'Arlesey station late night taxi', 'Arlesey High Street taxi',
      'Church End Arlesey taxi', 'Fairfield Park taxi', 'Fairfield Park SG5 taxi',
      'Fairfield Hall Arlesey taxi', 'Bannatyne Fairfield taxi', 'Stotfold taxi',
      'Stotfold SG5 taxi', 'Astwick taxi', 'Arlesey to Fairfield Park taxi',
      'Arlesey to Stotfold taxi', 'Arlesey to Henlow taxi', 'Arlesey to Lower Stondon taxi',
      'Arlesey to Hitchin taxi', 'Arlesey to Letchworth taxi', 'Arlesey to Baldock taxi',
      'Arlesey to Shefford taxi', 'Arlesey to Biggleswade taxi', 'Arlesey to Lister Hospital taxi',
      'Arlesey to Luton airport taxi', 'Arlesey to Stansted airport taxi',
      'Arlesey to Heathrow airport taxi', 'Arlesey to Gatwick airport taxi',
      'Arlesey to Birmingham airport taxi', 'Fairfield Park to Luton airport taxi',
      'Stotfold to Luton airport taxi', 'Stotfold to Stansted airport taxi',
      'Arlesey airport transfers', 'Arlesey 8 seater taxi', 'Arlesey executive chauffeur',
      'Jos Rural Cars Arlesey', '01462 667-667 Arlesey taxi'
    ]
  },
  {
    cluster: 'Upper Caldecote (SG18) & Northill',
    folder: '07-upper-caldecote',
    domain: 'www.josruralcarsuppercaldecote.com',
    town: 'Upper Caldecote',
    postcode: 'SG18',
    landline: '01767 601-601',
    baseTerms: [
      'taxi Upper Caldecote', 'Upper Caldecote taxi', 'Upper Caldecote taxis',
      'taxis in Upper Caldecote', 'taxi near me Upper Caldecote', 'Upper Caldecote taxi number',
      'Upper Caldecote cab', 'private hire Upper Caldecote', '24 hour taxi Upper Caldecote',
      'Upper Caldecote SG18 taxi', 'Lower Caldecote taxi', 'Caldecote Bedfordshire taxi',
      'Northill taxi', 'Northill SG18 taxi', 'The Crown Northill taxi', 'Ickwell taxi',
      'Ickwell Green taxi', 'Ickwell May Day taxi', 'Thorncote Green taxi',
      'Hatch Bedfordshire taxi', 'Old Warden SG18 taxi', 'Hare and Hounds Old Warden taxi',
      'Upper Caldecote to Biggleswade station taxi', 'Upper Caldecote to Biggleswade taxi',
      'Upper Caldecote to Sandy station taxi', 'Upper Caldecote to Sandy taxi',
      'Upper Caldecote to Bedford taxi', 'Upper Caldecote to Bedford Hospital taxi',
      'Upper Caldecote to Hitchin taxi', 'Upper Caldecote to Cambridge taxi',
      'Upper Caldecote to Shuttleworth taxi', 'Upper Caldecote to Luton airport taxi',
      'Upper Caldecote to Stansted airport taxi', 'Upper Caldecote to Heathrow airport taxi',
      'Upper Caldecote to Gatwick airport taxi', 'Upper Caldecote to Birmingham airport taxi',
      'Lower Caldecote to Luton airport taxi', 'Northill to Luton airport taxi',
      'Ickwell to Heathrow airport taxi', 'Upper Caldecote airport transfers',
      'Upper Caldecote 8 seater taxi', 'Upper Caldecote village taxi',
      'rural taxi Upper Caldecote', 'Jos Rural Cars Upper Caldecote',
      '01767 601-601 Upper Caldecote taxi'
    ]
  }
];

const MAIN_SITE_CLUSTERS = [
  {
    cluster: 'UK Airport Transfers (Central Beds Hub)',
    folder: 'main',
    domain: 'www.josruralcars.co.uk',
    baseTerms: [
      'Central Bedfordshire airport transfers', 'Bedfordshire airport taxi',
      'fixed price airport taxi Bedfordshire', 'Central Bedfordshire to Luton airport taxi',
      'Central Bedfordshire to Heathrow taxi', 'Central Bedfordshire to Stansted taxi',
      'Central Bedfordshire to Gatwick taxi', 'Central Bedfordshire to Birmingham airport taxi',
      'Central Bedfordshire to London City airport', 'Central Bedfordshire to Bristol airport taxi',
      'Luton airport transfer SG18', 'Luton airport transfer SG19', 'Luton airport transfer SG17',
      'Luton airport transfer SG16', 'Luton airport transfer SG15', 'Heathrow Terminal 5 taxi Bedfordshire',
      'Heathrow Terminal 2 taxi Bedfordshire', 'Heathrow Terminal 3 taxi Bedfordshire',
      'Heathrow Terminal 4 taxi Bedfordshire', 'Heathrow meet and greet Bedfordshire',
      'Gatwick North Terminal taxi Bedfordshire', 'Gatwick South Terminal taxi Bedfordshire',
      'Stansted Express drop off taxi Bedfordshire', 'Luton private jet FBO transfer',
      'Signature Aviation Luton chauffeur', 'Harrods Aviation Luton taxi',
      'airport taxi with flight tracking UK', 'airport taxi 60 minutes free wait',
      'fixed fare airport transfer no surge', 'early morning airport taxi Bedfordshire',
      '3am airport taxi Central Bedfordshire', '4am airport taxi Biggleswade Sandy',
      'family holiday airport taxi 8 seater', 'airport taxi with child seat Bedfordshire',
      'airport taxi with booster seat UK', 'return airport transfer Bedfordshire',
      'group airport minibus Central Bedfordshire', '8 seater airport transfer Luton',
      '8 seater airport transfer Heathrow', '8 seater airport transfer Gatwick',
      '8 seater airport transfer Stansted', '7 seater airport taxi Bedfordshire',
      '6 seater airport taxi Bedfordshire', 'executive Mercedes airport transfer UK',
      'Mercedes E Class chauffeur Bedfordshire', 'Mercedes V Class airport transfer UK',
      'luxury airport chauffeur Bedfordshire', 'business airport transfer Central Beds',
      'corporate account airport taxi Bedfordshire', 'VAT receipt airport taxi UK',
      'out of area taxi 2.50 per mile UK', 'fixed per mile taxi UK',
      'long distance taxi Central Bedfordshire', 'Bedfordshire to Central London taxi',
      'Bedfordshire to Mayfair chauffeur', 'Bedfordshire to Canary Wharf taxi',
      'Bedfordshire to St Pancras Eurostar taxi', 'Bedfordshire to Southampton cruise port taxi',
      'Bedfordshire to Dover cruise port taxi', 'Bedfordshire to Silverstone taxi',
      'Bedfordshire to Bicester Village chauffeur', 'Bedfordshire to Cotswolds private driver',
      'Jos Rural Cars', 'Jos Rural Cars UK', 'josruralcars.co.uk', 'josruralcars.com'
    ]
  },
  {
    cluster: 'Wider Central Bedfordshire & Border Towns',
    folder: 'main',
    domain: 'www.josruralcars.co.uk',
    baseTerms: [
      'Central Bedfordshire taxi', 'Central Beds taxi service', 'Bedfordshire rural taxi',
      'rural taxi near me Bedfordshire', 'Potton taxi SG19', 'Potton to Luton airport taxi',
      'Potton to Heathrow taxi', 'Potton to Biggleswade taxi', 'Ampthill taxi MK45',
      'Ampthill to Luton airport taxi', 'Ampthill to Heathrow taxi', 'Flitwick taxi MK45',
      'Flitwick station taxi', 'Flitwick to Luton airport taxi', 'Flitwick to Heathrow taxi',
      'Flitwick to Gatwick taxi', 'Dunstable taxi LU6', 'Dunstable to Luton airport taxi',
      'Houghton Regis taxi', 'Leighton Buzzard taxi LU7', 'Leighton Buzzard to Heathrow taxi',
      'Cranfield taxi MK43', 'Cranfield University airport transfer',
      'Cranfield Technology Park chauffeur', 'Cranfield to Birmingham airport taxi',
      'Woburn taxi MK17', 'Center Parcs Woburn Forest taxi', 'Woburn Abbey chauffeur',
      'Bedford taxi MK40', 'Bedford to Luton airport taxi', 'Bedford to Heathrow taxi',
      'Hitchin taxi 01462', 'Letchworth Garden City airport taxi', 'Baldock airport taxi',
      'Stevenage to Luton airport taxi', 'St Albans to Heathrow chauffeur',
      'Cambridge Science Park airport taxi', 'Milton Keynes to Heathrow taxi'
    ]
  },
  {
    cluster: 'High-Intent Local, Medical, Wedding & Corporate',
    folder: 'main',
    domain: 'www.josruralcars.co.uk',
    baseTerms: [
      'taxi near me now Central Bedfordshire', 'book taxi online Bedfordshire',
      'instant taxi quote map Bedfordshire', 'taxi fare calculator per mile UK',
      'pre book taxi Central Bedfordshire', 'reliable rural taxi Bedfordshire',
      'licensed private hire Central Bedfordshire', 'DBS checked taxi driver Bedfordshire',
      'safe female friendly taxi Bedfordshire', 'elderly friendly local taxi Bedfordshire',
      'hospital appointment taxi Bedfordshire', 'Bedford Hospital taxi service',
      'Lister Hospital Stevenage taxi', 'Addenbrookes Hospital taxi from Beds',
      'wedding guest taxi Central Bedfordshire', 'wedding chauffeur Mercedes Bedfordshire',
      'prom car Mercedes Bedfordshire', 'race day chauffeur Newmarket Ascot',
      'corporate roadshow chauffeur UK', 'executive business travel Bedfordshire',
      'train station taxi Central Bedfordshire', 'late night station pickup Bedfordshire',
      'WhatsApp taxi booking Bedfordshire', 'card payment taxi Central Bedfordshire',
      'Apple Pay taxi booking UK', 'Stripe online taxi booking UK',
      '01767 601-601 taxi', '01462 667-667 taxi', 'call local taxi Central Bedfordshire',
      '24/7 taxi dispatch Bedfordshire', 'no surge taxi Bedfordshire',
      'Uber alternative Central Bedfordshire', 'best rated taxi Biggleswade Sandy',
      'airport taxi quotes Central Bedfordshire', 'door to door UK private hire',
      'executive estate car airport transfer', 'golf trip taxi Central Bedfordshire',
      'ski luggage airport transfer Bedfordshire', 'cruise terminal transfer from Bedfordshire',
      'group party bus alternative 8 seater MPV', 'university student airport transfer Beds',
      'VIP executive car hire with driver Beds', 'private hire taxi SG15 SG16 SG17 SG18 SG19',
      'Central Beds out of area chauffeur', 'Bedfordshire fixed fare private hire'
    ]
  }
];

function classifyIntent(kw) {
  const s = kw.toLowerCase();
  if (/number|01767|01462|book|quote|calculator|whatsapp|near me|now|24 hour|24\/7|cheap|call/.test(s)) {
    return 'Transactional (High-Conversion)';
  }
  if (/airport|luton|heathrow|stansted|gatwick|birmingham|bristol|london city|terminal|fbo|cruise/.test(s)) {
    return 'Airport & Long-Distance';
  }
  if (/station|hospital|champneys|mod |priory|shuttleworth|rspb|center parcs|wedding|corporate|chauffeur|8 seater|mpv/.test(s)) {
    return 'Commercial / Landmark';
  }
  return 'Local Pack / Geo-SEO';
}

const allEntries = [];
const seen = new Set();

for (const group of [...TOWN_CLUSTERS, ...MAIN_SITE_CLUSTERS]) {
  for (const rawKw of group.baseTerms) {
    const kw = rawKw.trim();
    const norm = kw.toLowerCase();
    if (!kw || seen.has(norm)) continue;
    seen.add(norm);
    allEntries.push({
      id: allEntries.length + 1,
      keyword: kw,
      cluster: group.cluster,
      targetDomain: group.domain,
      folder: group.folder,
      intent: classifyIntent(kw),
      priority: classifyIntent(kw).startsWith('Transactional') || classifyIntent(kw).startsWith('Airport') ? 'High' : 'Medium-High'
    });
  }
}

// Trim or verify exact 500+ count (target >= 500 unique keywords)
if (allEntries.length < 500) {
  throw new Error(`Expected at least 500 unique keywords, only got ${allEntries.length}`);
}

const final500 = allEntries.slice(0, 500);

// 1. Write JSON
fs.writeFileSync(
  path.join(__dirname, '500-google-seo-keywords.json'),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      totalKeywords: final500.length,
      domains: [
        'www.josruralcars.co.uk',
        'www.josruralcars.com',
        'www.josruralcarssandy.com',
        'www.josruralcarsbiggleswade.com',
        'www.josruralcarsshefford.com',
        'www.josruralcarshenlow.com',
        'www.josruralcarschicksands.com',
        'www.josruralcarsarlesey.com',
        'www.josruralcarsuppercaldecote.com'
      ],
      keywords: final500
    },
    null,
    2
  ) + '\n',
  'utf8'
);

// 2. Write CSV (ready for Google Ads Keyword Planner / Search Console / Ahrefs / Semrush)
const csvEscape = (v) => `"${String(v).replace(/"/g, '""')}"`;
const csvLines = [
  'ID,Keyword,Cluster,Target Domain,Search Intent,Priority',
  ...final500.map((r) =>
    [r.id, r.keyword, r.cluster, r.targetDomain, r.intent, r.priority].map(csvEscape).join(',')
  )
];
fs.writeFileSync(path.join(__dirname, '500-google-seo-keywords.csv'), csvLines.join('\n') + '\n', 'utf8');

// 3. Write clean Markdown Playbook grouped by cluster
const byCluster = new Map();
for (const item of final500) {
  if (!byCluster.has(item.cluster)) byCluster.set(item.cluster, []);
  byCluster.get(item.cluster).push(item);
}

const md = [
  "# Jo's Rural Cars — 500 Google SEO Target Keywords Master Blueprint",
  '',
  `> **Total Unique Keywords:** ${final500.length} | **Network:** \`josruralcars.co.uk\`, \`josruralcars.com\`, and all 7 dedicated Central Bedfordshire town domains.`,
  '',
  '## How These 500 Keywords Are Distributed (Google White-Hat Architecture)',
  'Instead of stuffing 500 keywords into one page (which triggers Google spam filters), these 500 high-intent UK searches are cleanly mapped across your **main booking hub** and **7 dedicated local town websites**, backed by matching JSON-LD `TaxiService` / `OfferCatalog` / `knowsAbout` structured data and clickable local service links.',
  '',
  '## Summary by Cluster',
  '',
  '| Cluster | Target Domain | Keywords |',
  '|---|---|---:|',
  ...[...byCluster.entries()].map(
    ([cluster, items]) => `| ${cluster} | \`${items[0].targetDomain}\` | ${items.length} |`
  ),
  '',
  ...([...byCluster.entries()].flatMap(([cluster, items]) => [
    `## ${cluster} (\`${items[0].targetDomain}\` — ${items.length} Keywords)`,
    '',
    '| # | Target Search Keyword | Search Intent | Priority |',
    '|---:|---|---|---|',
    ...items.map((r) => `| ${r.id} | ${r.keyword} | ${r.intent} | ${r.priority} |`),
    ''
  ]))
].join('\n');

fs.writeFileSync(path.join(__dirname, '500-google-seo-keywords.md'), md + '\n', 'utf8');

console.log(`✅ Generated ${final500.length} unique Google SEO keywords across ${byCluster.size} clusters!`);
for (const [cluster, items] of byCluster.entries()) {
  console.log(`   - ${cluster}: ${items.length} keywords -> ${items[0].targetDomain}`);
}
