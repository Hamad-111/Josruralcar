# Jo's Rural Cars — 7 Standalone Town Websites (Ready to Connect Domains)

This folder contains **7 complete, self-contained standalone marketing & SEO websites** pre-configured for your exact 7 `.com` domains and linked to both main websites (**`josruralcars.co.uk`** & **`josruralcars.com`**) and both customer landlines (**`01767 601-601`** & **`01462 667-667`**).

## The 7 Standalone Websites & Exact Domains

| # | Deploy Folder (Root Directory) | Town / Postcode | Pre-Configured Live Domain |
|---|---|---|---|
| 1 | `marketing-sites/01-sandy/` | **Sandy (SG19)** | `https://www.josruralcarssandy.com` |
| 2 | `marketing-sites/02-biggleswade/` | **Biggleswade (SG18)** | `https://www.josruralcarsbiggleswade.com` |
| 3 | `marketing-sites/03-shefford/` | **Shefford (SG17)** | `https://www.josruralcarsshefford.com` |
| 4 | `marketing-sites/04-henlow/` | **Henlow & Henlow Camp (SG16)** | `https://www.josruralcarshenlow.com` |
| 5 | `marketing-sites/05-chicksands/` | **Chicksands & MOD (SG17)** | `https://www.josruralcarschicksands.com` |
| 6 | `marketing-sites/06-arlesey/` | **Arlesey & Station (SG15)** | `https://www.josruralcarsarlesey.com` |
| 7 | `marketing-sites/07-upper-caldecote/` | **Upper Caldecote (SG18)** | `https://www.josruralcarsuppercaldecote.com` |

Each folder is 100% standalone (~300–525 KB total with web-optimized images) and contains:
- `index.html` (unique local SEO copy, interactive quote calculator, JSON-LD `TaxiService` + `LocalBusiness` + `FAQPage` + `BreadcrumbList`, canonical, `hreflang`, Geo/ICBM tags)
- `styles.css` & `app.js` (zero build step needed, instant load)
- `robots.txt` & `sitemap.xml` (pre-filled with that exact `.com` domain)
- `vercel.json` (automatic `301` redirect from apex `josruralcars*.com` → `https://www.josruralcars*.com` + security & cache headers)
- `site-config.json` & self-contained `assets/images/`

---

## How to Connect Your 7 Domains

### Option A — Deploy All 7 on Vercel (Fastest & Free Tier Ready)
Create 7 separate projects in Vercel pointing to this GitHub repository, setting **Framework Preset = Other**, **Build Command = (empty)**, **Output Directory = `.`**, and setting each project's **Root Directory** & **Custom Domain** as follows:

1. Root Directory: `marketing-sites/01-sandy` → Connect `www.josruralcarssandy.com` (+ `josruralcarssandy.com`)
2. Root Directory: `marketing-sites/02-biggleswade` → Connect `www.josruralcarsbiggleswade.com` (+ `josruralcarsbiggleswade.com`)
3. Root Directory: `marketing-sites/03-shefford` → Connect `www.josruralcarsshefford.com` (+ `josruralcarsshefford.com`)
4. Root Directory: `marketing-sites/04-henlow` → Connect `www.josruralcarshenlow.com` (+ `josruralcarshenlow.com`)
5. Root Directory: `marketing-sites/05-chicksands` → Connect `www.josruralcarschicksands.com` (+ `josruralcarschicksands.com`)
6. Root Directory: `marketing-sites/06-arlesey` → Connect `www.josruralcarsarlesey.com` (+ `josruralcarsarlesey.com`)
7. Root Directory: `marketing-sites/07-upper-caldecote` → Connect `www.josruralcarsuppercaldecote.com` (+ `josruralcarsuppercaldecote.com`)

At your domain registrar (GoDaddy / Namecheap / 123-reg / Cloudflare), add Vercel's DNS records for each domain:
- `A` record for `@` → `76.76.21.21`
- `CNAME` record for `www` → `cname.vercel-dns.com`

### Option B — Upload via cPanel / Shared Hosting / Netlify / Cloudflare Pages
Upload all files inside each `marketing-sites/0X-<town>/` folder directly to that domain's `public_html/` (or drop the folder onto Netlify/Cloudflare Pages).

---

## After Connecting Domains — Google Ranking Checklist

1. **Google Search Console**: Add all 7 `www.josruralcars*.com` properties and submit each domain's `https://www.josruralcars<town>.com/sitemap.xml`.
2. **Google Business Profile**: Ensure **Jo's Rural Cars** lists Sandy, Biggleswade, Shefford, Henlow, Chicksands, Arlesey, and Upper Caldecote in Service Areas with matching landlines `01767 601-601` & `01462 667-667`.
3. **Need to edit content or domains later?**
   - Edit `marketing-sites/domains.json` or `marketing-sites/sites-data.mjs`
   - Run `npm run marketing:build`
   - Run `npm run marketing:verify`
