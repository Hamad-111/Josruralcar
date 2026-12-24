/**
 * Renders complete, self-contained, ultra-user-friendly, environment-matched
 * HTML, CSS, JS, robots.txt, sitemap.xml, vercel.json, and site-config.json
 * for each of the 7 standalone Central Bedfordshire town websites.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRAND_CONTACT, EXECUTIVE_TIERS, FLEET_TIERS } from './sites-data.mjs';

const __tplFile = fileURLToPath(import.meta.url);
const __tplDir = path.dirname(__tplFile);
const KEYWORDS_DB_PATH = path.resolve(__tplDir, '..', 'seo', '500-google-seo-keywords.json');
const KEYWORDS_DB = fs.existsSync(KEYWORDS_DB_PATH)
  ? JSON.parse(fs.readFileSync(KEYWORDS_DB_PATH, 'utf8')).keywords || []
  : [];

function getSiteKeywords(folder) {
  return KEYWORDS_DB.filter(k => k.folder === folder).map(k => k.keyword);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const FARE_MARKUP_MULTIPLIER = 1.025; // +2.5% applied cleanly once to every website fare

function applyFareMarkup(rawAmount) {
  const rawPence = Math.round(Number(rawAmount || 0) * 100);
  return Math.floor((rawPence * 1025 + 500) / 1000) / 100;
}

function formatGbp(amount) {
  return `£${Number(amount || 0).toFixed(2)}`;
}

function normalizeOrigin(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

export function buildBookingDeepLink(mainPrimaryUrl, { pickup, dropoff, passengers = '2 Passengers', vehicle, sourceSlug }) {
  const base = normalizeOrigin(mainPrimaryUrl);
  const params = new URLSearchParams();
  if (pickup) params.set('pickup', pickup);
  if (dropoff) params.set('dropoff', dropoff);
  if (passengers) params.set('passengers', passengers);
  if (vehicle) params.set('vehicle', vehicle);
  if (sourceSlug) params.set('utm_source', sourceSlug);
  params.set('utm_medium', 'town-website');
  return `${base}/?${params.toString()}#select-vehicle`;
}

export function renderJsonLd(site, domainUrl, domainsConfig) {
  const origin = normalizeOrigin(domainUrl);
  const mainPrimary = normalizeOrigin(domainsConfig.mainPrimaryUrl || BRAND_CONTACT.mainPrimaryUrl);
  const mainSecondary = normalizeOrigin(domainsConfig.mainSecondaryUrl || BRAND_CONTACT.mainSecondaryUrl);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: `${origin}/`,
        name: site.brandTitle,
        alternateName: BRAND_CONTACT.parentName,
        inLanguage: 'en-GB'
      },
      {
        '@type': 'TaxiService',
        '@id': `${origin}/#service`,
        name: `${site.brandTitle} — ${BRAND_CONTACT.parentName}`,
        url: `${origin}/`,
        logo: `${origin}/assets/images/logo.png`,
        image: `${origin}/${site.heroImage.replace(/^\.\//, '')}`,
        description: site.metaDescription,
        telephone: site.environment.primaryPhone.href.replace('tel:', '').replace('+44', '+44 '),
        email: BRAND_CONTACT.emails?.info || BRAND_CONTACT.email,
        contactPoint: [
          { '@type': 'ContactPoint', contactType: 'reservations', email: BRAND_CONTACT.emails.booking, telephone: '+44 1767 601-601', areaServed: 'GB' },
          { '@type': 'ContactPoint', contactType: 'customer service', email: BRAND_CONTACT.emails.info, telephone: '+44 1462 677-677', areaServed: 'GB' },
          { '@type': 'ContactPoint', contactType: 'billing support', email: BRAND_CONTACT.emails.accounts, areaServed: 'GB' },
          { '@type': 'ContactPoint', contactType: 'complaints', email: BRAND_CONTACT.emails.complaint, areaServed: 'GB' }
        ],
        priceRange: '££',
        currenciesAccepted: 'GBP',
        paymentAccepted: 'Cash, Credit Card, Debit Card, Apple Pay, Stripe',
        openingHoursSpecification: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '00:00',
          closes: '23:59'
        },
        knowsAbout: getSiteKeywords(site.folder).slice(0, 25),
        areaServed: [
          ...site.areas.map(a => ({
            '@type': 'City',
            name: a.name,
            postalCode: a.postcode,
            addressCountry: 'GB'
          })),
          {
            '@type': 'AdministrativeArea',
            name: 'Central Bedfordshire'
          },
          {
            '@type': 'Country',
            name: 'United Kingdom'
          }
        ],
        provider: {
          '@type': 'LocalBusiness',
          '@id': `${mainPrimary}/#organization`,
          name: BRAND_CONTACT.parentName,
          url: `${mainPrimary}/`,
          sameAs: [
            `${mainPrimary}/`,
            `${mainSecondary}/`,
            ...(BRAND_CONTACT.socials ? [BRAND_CONTACT.socials.instagram, BRAND_CONTACT.socials.facebook, BRAND_CONTACT.socials.tiktok] : [])
          ],
          telephone: ['+44 1767 601-601', '+44 1462 677-677'],
          email: BRAND_CONTACT.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'The White House, 23 Clifton Road',
            addressLocality: 'Shefford',
            addressRegion: 'Central Bedfordshire',
            postalCode: 'SG17 5AF',
            addressCountry: 'GB'
          },
          hasMap: BRAND_CONTACT.googleMapsUrl
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: `${site.shortLabel} Fixed-Price Rides & Airport Transfers`,
          itemListElement: site.routes.map(r => ({
            '@type': 'Offer',
            priceCurrency: 'GBP',
            price: applyFareMarkup(r.fare).toFixed(2),
            itemOffered: {
              '@type': 'Service',
              name: `${r.from} to ${r.to} Private Taxi`
            }
          }))
        }
      },
      {
        '@type': 'FAQPage',
        '@id': `${origin}/#faq`,
        mainEntity: site.faqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a
          }
        }))
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${origin}/#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: "Jo's Rural Cars UK",
            item: `${mainPrimary}/`
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: site.shortLabel,
            item: `${origin}/`
          }
        ]
      }
    ]
  };

  return JSON.stringify(schema, null, 2);
}

export function renderIndexHtml(site, allSites, domainsConfig) {
  const origin = normalizeOrigin(domainsConfig.sites[site.folder]);
  const mainPrimary = normalizeOrigin(domainsConfig.mainPrimaryUrl || BRAND_CONTACT.mainPrimaryUrl);
  const mainSecondary = normalizeOrigin(domainsConfig.mainSecondaryUrl || BRAND_CONTACT.mainSecondaryUrl);
  const env = site.environment;
  const primaryPhone = env.primaryPhone;
  const secondaryPhone = env.secondaryPhone;

  const heroBookLink = buildBookingDeepLink(mainPrimary, {
    pickup: site.defaultPickup,
    dropoff: site.defaultDropoff,
    passengers: '2 Passengers',
    sourceSlug: site.slug
  });

  const quickChipsHtml = env.quickChips
    .map(
      (chip, idx) =>
        `<button type="button" class="quick-chip${idx === 0 ? ' active' : ''}" data-route-index="${chip.routeIndex}"><span>${chip.icon}</span> ${escapeHtml(chip.label)}</button>`
    )
    .join('\n                ');

  const routeOptionsHtml = site.routes
    .map(
      (r, i) =>
        `<option value="${i}">${escapeHtml(r.from)} → ${escapeHtml(r.to)} (${r.miles} mi • From ${formatGbp(applyFareMarkup(r.fare))})</option>`
    )
    .join('\n                ');

  const vehicleButtonsHtml = FLEET_TIERS.map((car, idx) => {
    const startFare = applyFareMarkup(Math.round(site.routes[0].fare * car.multiplier));
    return `
                <button type="button" class="veh-pill${idx === 0 ? ' active' : ''}" data-vehicle="${car.id}" aria-pressed="${idx === 0 ? 'true' : 'false'}">
                  <span class="veh-name">${escapeHtml(car.shortName)}</span>
                  <span class="veh-pax">${escapeHtml(car.paxShort)}</span>
                  <strong class="veh-fare" data-veh-fare="${car.id}">${formatGbp(startFare)}</strong>
                </button>`;
  }).join('');

  const localFactsHtml = env.localFacts
    .map(
      f => `
        <div class="env-fact-card">
          <div class="env-fact-icon" aria-hidden="true">${f.icon}</div>
          <div>
            <span class="env-fact-label">${escapeHtml(f.label)}</span>
            <strong class="env-fact-value">${escapeHtml(f.value)}</strong>
          </div>
        </div>`
    )
    .join('');

  const highlightsHtml = site.localHighlights
    .map(
      h => `
        <article class="highlight-card">
          <div class="highlight-icon" aria-hidden="true">${h.icon}</div>
          <h3>${escapeHtml(h.title)}</h3>
          <p>${escapeHtml(h.text)}</p>
        </article>`
    )
    .join('');

  const routesRowsHtml = site.routes
    .map(r => {
      const sedanFare = applyFareMarkup(r.fares?.sedan ?? r.fare);
      const estateFare = applyFareMarkup(r.fares?.estate ?? Math.round(r.fare * 1.15));
      const execFare = applyFareMarkup(r.fares?.executive ?? Math.round(r.fare * 1.25));
      const mpvFare = applyFareMarkup(r.fares?.mpv ?? Math.round(r.fare * 1.55));
      const badgeLabel = r.type === 'airport' ? '✈️ Airport' : '🚕 Local / Rail';
      const deepLink = buildBookingDeepLink(mainPrimary, {
        pickup: r.from,
        dropoff: r.to,
        passengers: '2 Passengers',
        sourceSlug: site.slug
      });
      return `
        <tr data-route-type="${r.type}">
          <td data-label="Route">
            <span class="route-type-tag route-type-${r.type}">${badgeLabel}</span>
            <div class="route-title">
              <strong>${escapeHtml(r.from)}</strong>
              <span class="route-arrow" aria-hidden="true">→</span>
              <span>${escapeHtml(r.to)}</span>
            </div>
          </td>
          <td data-label="Distance &amp; Time"><strong>${r.miles} mi</strong> <span class="muted">(${escapeHtml(r.duration)})</span></td>
          <td data-label="4-Seater" class="fare-cell">${formatGbp(sedanFare)}</td>
          <td data-label="Estate Car" class="fare-cell">${formatGbp(estateFare)}</td>
          <td data-label="6-Seater" class="fare-cell">${formatGbp(execFare)}</td>
          <td data-label="8-Seater" class="fare-cell">${formatGbp(mpvFare)}</td>
          <td data-label="Book">
            <a class="btn btn-sm btn-primary" href="${escapeHtml(deepLink)}" target="_blank" rel="noopener noreferrer">
              Book Now →
            </a>
          </td>
        </tr>`;
    })
    .join('');

  const fleetHtml = FLEET_TIERS.map(car => {
    const sampleFare = applyFareMarkup(Math.round(site.routes[0].fare * car.multiplier));
    const fleetBookLink = buildBookingDeepLink(mainPrimary, {
      pickup: site.defaultPickup,
      dropoff: site.defaultDropoff,
      passengers: car.id === 'mpv' ? '5-8 Passengers' : car.id === 'executive' ? '5-8 Passengers' : car.id === 'estate' ? '4 Passengers' : '2 Passengers',
      vehicle: car.id,
      sourceSlug: site.slug
    });
    return `
        <article class="fleet-card">
          <div class="fleet-img-wrap">
            <img src="${car.image}" loading="lazy" alt="${escapeHtml(car.name)} available in ${escapeHtml(site.townName)}" />
            <span class="fleet-badge">From ${formatGbp(sampleFare)}</span>
          </div>
          <div class="fleet-body">
            <h3>${escapeHtml(car.name)}</h3>
            <div class="fleet-specs">
              <span>👤 ${escapeHtml(car.passengers)}</span>
              <span>🧳 ${escapeHtml(car.luggage)}</span>
            </div>
            <a class="btn btn-outline btn-block" href="${escapeHtml(fleetBookLink)}" target="_blank" rel="noopener noreferrer">
              Select ${escapeHtml(car.shortName)} →
            </a>
          </div>
        </article>`;
  }).join('');

  const executiveFleetHtml = EXECUTIVE_TIERS.map(car => {
    const sampleBase = Math.round(site.routes[0].fare * car.multiplier);
    const sampleFare = applyFareMarkup(sampleBase + car.surcharge);
    const surchargeDisplay = formatGbp(applyFareMarkup(car.surcharge));
    const fleetBookLink = buildBookingDeepLink(mainPrimary, {
      pickup: site.defaultPickup,
      dropoff: site.defaultDropoff,
      passengers: car.id === 'exec_mpv' || car.id === 'exec_6seater' ? '5-8 Passengers' : car.id === 'exec_estate' ? '4 Passengers' : '2 Passengers',
      vehicle: car.id,
      sourceSlug: site.slug
    });
    return `
        <article class="fleet-card fleet-card-exec">
          <div class="fleet-img-wrap fleet-img-exec">
            <img src="${car.image}" loading="lazy" alt="${escapeHtml(car.name)} available in ${escapeHtml(site.townName)}" />
            <span class="fleet-badge fleet-badge-exec">+${surchargeDisplay} • From ${formatGbp(sampleFare)}</span>
          </div>
          <div class="fleet-body">
            <h3>${escapeHtml(car.name)}</h3>
            <div class="fleet-specs">
              <span>👤 ${escapeHtml(car.passengers)}</span>
              <span>🧳 ${escapeHtml(car.luggage)}</span>
            </div>
            <a class="btn btn-accent btn-block" href="${escapeHtml(fleetBookLink)}" target="_blank" rel="noopener noreferrer">
              Select ${escapeHtml(car.shortName)} →
            </a>
          </div>
        </article>`;
  }).join('');

  const areasHtml = site.areas
    .map(
      a => `
        <article class="area-card" id="area-${a.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}">
          <div class="area-top">
            <h3>${escapeHtml(a.name)}</h3>
            <span class="postcode-pill">${escapeHtml(a.postcode)}</span>
          </div>
          <p>${escapeHtml(a.note)}</p>
          <a class="area-link" href="${escapeHtml(
            buildBookingDeepLink(mainPrimary, {
              pickup: `${a.name} (${a.postcode})`,
              dropoff: site.defaultDropoff,
              sourceSlug: site.slug
            })
          )}" target="_blank" rel="noopener noreferrer">
            Check Fare &amp; Map →
          </a>
        </article>`
    )
    .join('');

  const testimonialsHtml = site.testimonials
    .map(
      t => `
        <article class="review-card">
          <div class="stars" aria-hidden="true">✓ LOCAL SERVICE</div>
          <p class="review-quote">${escapeHtml(t.quote)}</p>
          <div class="review-meta">
            <strong>${escapeHtml(t.author)}</strong>
            <span>${escapeHtml(t.route)}</span>
          </div>
        </article>`
    )
    .join('');

  const faqsHtml = site.faqs
    .map(
      (f, idx) => `
        <div class="faq-item${idx === 0 ? ' open' : ''}">
          <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
            <span>${escapeHtml(f.q)}</span>
            <span class="faq-chevron" aria-hidden="true">▾</span>
          </button>
          <div class="faq-panel">
            <p>${escapeHtml(f.a)}</p>
          </div>
        </div>`
    )
    .join('');

  const networkLinksHtml = allSites
    .map(other => {
      const otherUrl = normalizeOrigin(domainsConfig.sites[other.folder]);
      const isCurrent = other.folder === site.folder;
      return isCurrent
        ? `<li><span class="network-current">${escapeHtml(other.shortLabel)} (You are here)</span></li>`
        : `<li><a href="${escapeHtml(otherUrl)}/" target="_blank" rel="noopener noreferrer">${escapeHtml(other.shortLabel)}</a></li>`;
    })
    .join('\n            ');

  const jsonLd = renderJsonLd(site, origin, domainsConfig);
  const firstRoute = site.routes[0];
  const siteKwList = getSiteKeywords(site.folder);
  const metaKeywordsStr = siteKwList.length > 0 ? siteKwList.slice(0, 32).join(', ') : site.keywords;
  const popularSearchPillsHtml = siteKwList
    .slice(0, 18)
    .map(kw => {
      const dest = /luton/i.test(kw)
        ? 'London Luton Airport (LTN)'
        : /heathrow/i.test(kw)
          ? 'London Heathrow Terminal 5 (LHR)'
          : /stansted/i.test(kw)
            ? 'London Stansted Airport (STN)'
            : /gatwick/i.test(kw)
              ? 'London Gatwick South Terminal (LGW)'
              : /london city|city airport|lcy/i.test(kw)
                ? 'London City Airport (LCY)'
                : /birmingham/i.test(kw)
                  ? 'Birmingham International Airport (BHX)'
                  : site.defaultDropoff;
      const veh = /8 seater|7 seater|mpv|minibus/i.test(kw) ? 'mpv' : /estate/i.test(kw) ? 'estate' : undefined;
      const link = buildBookingDeepLink(mainPrimary, {
        pickup: site.defaultPickup,
        dropoff: dest,
        passengers: veh === 'mpv' ? '5-8 Passengers' : '2 Passengers',
        vehicle: veh,
        sourceSlug: site.slug
      });
      return `<a class="search-pill" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">🔎 ${escapeHtml(kw)}</a>`;
    })
    .join('\n            ');

  const socialLinksHtml = BRAND_CONTACT.socials
    ? `
        <div class="social-border-links" aria-label="Follow Jo's Rural Cars on social media">
          <a href="${escapeHtml(BRAND_CONTACT.socials.instagram)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn social-ig" aria-label="Follow Jo's Rural Cars on Instagram" title="Instagram">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.55a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8A3.2 3.2 0 1 0 12 15.2 3.2 3.2 0 0 0 12 8.8Z"/></svg>
          </a>
          <a href="${escapeHtml(BRAND_CONTACT.socials.facebook)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn social-fb" aria-label="Follow Jo's Rural Cars on Facebook" title="Facebook">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.12A22.7 22.7 0 0 0 14.32 4c-2.45 0-4.12 1.5-4.12 4.24v2.36H7.45v3.2h2.75V22h3.3Z"/></svg>
          </a>
          <a href="${escapeHtml(BRAND_CONTACT.socials.tiktok)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn social-tt" aria-label="Follow Jo's Rural Cars on TikTok" title="TikTok">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3 0 .59.04.88.13V9.4a6.33 6.33 0 0 0-.88-.06A6.34 6.34 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43V8.76a8.16 8.16 0 0 0 4.77 1.52V6.84a4.85 4.85 0 0 1-1.04-.15Z"/></svg>
          </a>
        </div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(site.pageTitle)}</title>
  <meta name="description" content="${escapeHtml(site.metaDescription)}" />
  <meta name="keywords" content="${escapeHtml(metaKeywordsStr)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
  <meta name="author" content="${escapeHtml(BRAND_CONTACT.parentName)}" />
  <meta name="theme-color" content="${escapeHtml(site.theme.primary)}" />

  <link rel="canonical" href="${escapeHtml(origin)}/" />
  <link rel="alternate" hreflang="en-gb" href="${escapeHtml(origin)}/" />
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(origin)}/" />

  <!-- Browser Tab Logos & Google Search Favicons -->
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="shortcut icon" href="/favicon.ico" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
  <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />

  <!-- Open Graph / Social -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${escapeHtml(origin)}/" />
  <meta property="og:title" content="${escapeHtml(site.pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(site.metaDescription)}" />
  <meta property="og:image" content="${escapeHtml(origin)}/${site.heroImage.replace(/^\.\//, '')}" />
  <meta property="og:site_name" content="${escapeHtml(site.brandTitle)}" />
  <meta property="og:locale" content="en_GB" />

  <!-- Twitter Cards -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="${escapeHtml(origin)}/" />
  <meta name="twitter:title" content="${escapeHtml(site.pageTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(site.metaDescription)}" />
  <meta name="twitter:image" content="${escapeHtml(origin)}/${site.heroImage.replace(/^\.\//, '')}" />

  <!-- Geo & Local UK SEO Tags -->
  <meta name="geo.region" content="${escapeHtml(site.geoRegion)}" />
  <meta name="geo.placename" content="${escapeHtml(site.geoPlacename)}" />
  <meta name="geo.position" content="${escapeHtml(site.geoLat)};${escapeHtml(site.geoLng)}" />
  <meta name="ICBM" content="${escapeHtml(site.geoLat)}, ${escapeHtml(site.geoLng)}" />

  <!-- Structured Data (JSON-LD) -->
  <script type="application/ld+json">
${jsonLd}
  </script>

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="preload" as="image" href="${site.heroImage}" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <a href="#quoteCard" class="skip-link">Skip to quick booking calculator</a>

  <!-- Friendly Local Authority Top Bar -->
  <div class="top-strip">
    <div class="container top-strip-inner">
      <span class="top-env-text">📍 ${escapeHtml(env.settingLabel)} &bull; Official local site by <a href="${escapeHtml(mainPrimary)}/" target="_blank" rel="noopener noreferrer"><strong>josruralcars.co.uk</strong></a> &amp; <a href="${escapeHtml(mainSecondary)}/" target="_blank" rel="noopener noreferrer"><strong>josruralcars.com</strong></a></span>
      <div class="top-strip-contacts">
        <a href="${primaryPhone.href}" class="top-phone-primary">📞 ${primaryPhone.display}</a>
        <a href="${secondaryPhone.href}">📞 ${secondaryPhone.display}</a>
        <a href="${BRAND_CONTACT.whatsappHref}" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
        ${socialLinksHtml}
      </div>
    </div>
  </div>

  <!-- Clean Sticky Header -->
  <header class="site-header">
    <div class="container header-inner">
      <a href="#top" class="brand">
        <img src="./assets/images/logo.png" alt="${escapeHtml(BRAND_CONTACT.parentName)} Official Crest" class="brand-logo" />
        <div>
          <span class="brand-title">${escapeHtml(site.brandTitle)}</span>
          <span class="brand-sub">${escapeHtml(site.brandSub)}</span>
        </div>
      </a>

      <nav class="main-nav" aria-label="Local Navigation">
        <a href="#how-it-works">How It Works</a>
        <a href="#fixed-fares">Fixed Prices</a>
        <a href="#fleet">Vehicles</a>
        <a href="#areas">Local Areas</a>
        <a href="#faq">Help &amp; FAQs</a>
      </nav>

      <div class="header-cta">
        <a href="${primaryPhone.href}" class="header-call-pill" title="${escapeHtml(primaryPhone.tag)}">
          <span class="call-dot" aria-hidden="true"></span>
          <span>
            <small>${escapeHtml(primaryPhone.tag)}</small>
            <strong>${primaryPhone.display}</strong>
          </span>
        </a>
        <a href="${escapeHtml(heroBookLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-accent">Book Online</a>
      </div>

      <button type="button" class="mobile-toggle" id="mobileToggle" aria-label="Open menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>

    <div class="mobile-drawer" id="mobileDrawer">
      <a href="#quoteCard">🚕 Quick Fare Calculator</a>
      <a href="#how-it-works">✨ How Booking Works</a>
      <a href="#fixed-fares">💷 Local &amp; Airport Prices</a>
      <a href="#fleet">🚗 Choose Your Vehicle</a>
      <a href="#areas">📍 ${escapeHtml(site.townName)} Areas Covered</a>
      <a href="#faq">❓ Helpful FAQs</a>
      <div class="drawer-call-box">
        <a href="${primaryPhone.href}" class="btn btn-primary btn-block">📞 Call ${primaryPhone.display}</a>
        <a href="${secondaryPhone.href}" class="btn btn-outline btn-block">📞 Call ${secondaryPhone.display}</a>
        <a href="${BRAND_CONTACT.whatsappHref}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-block">💬 WhatsApp Booking</a>
      </div>
    </div>
  </header>

  <main id="top">
    <!-- Environment-Matched Hero Section -->
    <section class="hero" style="background-image: ${site.theme.heroOverlay}, url('${site.heroImage}');">
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="hero-pill">
            <span class="pulse-dot" aria-hidden="true"></span>
            ${escapeHtml(site.heroBadge)}
          </span>
          <h1>${escapeHtml(site.heroHeading)}</h1>
          <p class="hero-lead">${escapeHtml(site.heroSubtitle)}</p>

          <div class="hero-reassurance">
            <span>✓ Licensed Local Drivers</span>
            <span>✓ Exact Fixed Price Upfront</span>
            <span>✓ 24/7 Local Phone Desk</span>
          </div>

          <div class="hero-actions">
            <a href="${primaryPhone.href}" class="btn btn-accent btn-lg">
              📞 Call ${primaryPhone.display}
            </a>
            <a href="#fixed-fares" class="btn btn-glass btn-lg">
              See ${escapeHtml(site.townName)} Prices ↓
            </a>
          </div>

          <div class="hero-metrics">
            ${site.heroMetrics
              .map(
                m => `
            <div class="metric-card">
              <div class="metric-val">${escapeHtml(m.value)}</div>
              <div class="metric-lbl">${escapeHtml(m.label)}</div>
            </div>`
              )
              .join('')}
          </div>
        </div>

        <!-- Super User-Friendly Instant Quote Card -->
        <aside class="quote-card" id="quoteCard" aria-label="Quick Fare Estimator">
          <div class="quote-header">
            <span class="quote-kicker">1-TAP ${escapeHtml(site.townName.toUpperCase())} FARE CHECK</span>
            <h2>Where would you like to go?</h2>
            <p>Tap a popular destination below or type any postcode to see your fixed price immediately.</p>
          </div>

          <div class="quick-chips-wrap" role="group" aria-label="Popular destinations from ${escapeHtml(site.townName)}">
            ${quickChipsHtml}
          </div>

          <form id="corridorQuoteForm" class="quote-form">
            <div class="field">
              <label for="quickRouteSelect">Or choose from all popular ${escapeHtml(site.townName)} routes</label>
              <select id="quickRouteSelect">
                ${routeOptionsHtml}
                <option value="custom">Other UK Town / Postcode (£2.50/mi out of area)</option>
              </select>
            </div>

            <div class="field-row">
              <div class="field">
                <label for="quotePickup">📍 Pickup</label>
                <input type="text" id="quotePickup" value="${escapeHtml(firstRoute.from)}" required />
              </div>
              <div class="field">
                <label for="quoteDropoff">🏁 Drop-off</label>
                <input type="text" id="quoteDropoff" value="${escapeHtml(firstRoute.to)}" required />
              </div>
            </div>

            <div class="field">
              <label>🚗 Service Class &amp; Vehicle</label>
              <div class="class-toggle-row" role="group" aria-label="Service class">
                <button type="button" class="class-toggle-btn active" data-service-class="standard" aria-pressed="true">Standard Cars</button>
                <button type="button" class="class-toggle-btn" data-service-class="executive" aria-pressed="false">★ Executive Class (+£20.50 / +£30.75)</button>
              </div>
              <div class="veh-grid" id="vehicleSelectorGrid">
                ${vehicleButtonsHtml}
              </div>
              <input type="hidden" id="quoteVehicle" value="sedan" />
            </div>

            <div class="field">
              <label for="quotePassengers">👤 Passengers</label>
              <select id="quotePassengers">
                <option value="1 Passenger">1 Passenger</option>
                <option value="2 Passengers" selected>2 Passengers</option>
                <option value="3 Passengers">3 Passengers</option>
                <option value="4 Passengers">4 Passengers</option>
                <option value="5-8 Passengers">5–8 Passengers (8-Seater MPV)</option>
              </select>
            </div>

            <!-- Visual Route & Fixed Price Box -->
            <div class="fare-preview-box" id="farePreviewBox" aria-live="polite">
              <div class="fp-left">
                <span class="fp-route-line" id="fpRouteLine">${escapeHtml(firstRoute.from)} → ${escapeHtml(firstRoute.to)}</span>
                <span class="fp-label" id="fpRouteSummary">${firstRoute.miles} miles • ${escapeHtml(firstRoute.duration)} • Fixed Price</span>
              </div>
              <div class="fp-price" id="fpEstimatedPrice">${formatGbp(applyFareMarkup(firstRoute.fare))}</div>
            </div>

            <button type="submit" class="btn btn-primary btn-block btn-lg">
              View Live Route Map &amp; Book Now →
            </button>

            <div class="quote-call-row">
              <span>Prefer to book by phone?</span>
              <div class="quote-call-links">
                <a href="${primaryPhone.href}">📞 ${primaryPhone.display}</a>
                <a href="${secondaryPhone.href}">📞 ${secondaryPhone.display}</a>
                <a href="${BRAND_CONTACT.whatsappHref}" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
              </div>
            </div>
          </form>
        </aside>
      </div>
    </section>

    <!-- Local Town Environment Facts Band -->
    <section class="env-strip" aria-label="${escapeHtml(site.townName)} Local Travel Overview">
      <div class="container">
        <div class="env-facts-grid">
          ${localFactsHtml}
        </div>
      </div>
    </section>

    <!-- Plain-English 3-Step Booking Guide -->
    <section class="section" id="how-it-works">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">SIMPLE &amp; STRESS-FREE</span>
          <h2>How Booking in ${escapeHtml(site.townName)} Works in 3 Easy Steps</h2>
          <p>${escapeHtml(env.welcomeNote)}</p>
        </div>

        <div class="steps-grid">
          <div class="step-card">
            <span class="step-num">1</span>
            <h3>Choose Your Route</h3>
            <p>Tap a quick ${escapeHtml(site.townName)} destination above, type your postcode, or simply ring <strong>${primaryPhone.display}</strong>.</p>
          </div>
          <div class="step-card">
            <span class="step-num">2</span>
            <h3>See Your Exact Fixed Price</h3>
            <p>Review the start-to-end map &amp; mileage upfront. Local rides start at £15.38; out-of-area is £2.50/mile — zero surge charges.</p>
          </div>
          <div class="step-card">
            <span class="step-num">3</span>
            <h3>Relax — Your Driver Arrives Early</h3>
            <p>We track trains &amp; flights automatically, help with every bag, and accept card, Apple Pay, Stripe, or cash.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Local Town Guide Section -->
    <section class="section section-tint" id="corridor-guide">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">TAILORED FOR ${escapeHtml(site.townName.toUpperCase())}</span>
          <h2>${escapeHtml(site.corridorIntroTitle)}</h2>
          <p>${escapeHtml(site.corridorIntroText)}</p>
        </div>
        <div class="highlights-grid">
          ${highlightsHtml}
        </div>
      </div>
    </section>

    <!-- Filterable Fixed Fares Table (Auto-Converts to Friendly Cards on Mobile!) -->
    <section class="section" id="fixed-fares">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">NO METERS • NO SURGE • NO SURPRISES</span>
          <h2>${escapeHtml(site.routesTitle)}</h2>
          <p>${escapeHtml(site.routesSubtitle)}</p>
        </div>

        <div class="route-filter-tabs" role="tablist" aria-label="Filter routes">
          <button type="button" class="filter-tab active" data-filter="all" role="tab" aria-selected="true">All Routes</button>
          <button type="button" class="filter-tab" data-filter="local" role="tab" aria-selected="false">🚕 Local &amp; Station Rides</button>
          <button type="button" class="filter-tab" data-filter="airport" role="tab" aria-selected="false">✈️ UK Airport Transfers</button>
        </div>

        <div class="table-wrap">
          <table class="fares-table" id="faresTable">
            <thead>
              <tr>
                <th>Journey from ${escapeHtml(site.townName)}</th>
                <th>Distance &amp; Time</th>
                <th>4-Seater</th>
                <th>Estate Car</th>
                <th>6-Seater</th>
                <th>8-Seater</th>
                <th>Book</th>
              </tr>
            </thead>
            <tbody>
              ${routesRowsHtml}
            </tbody>
          </table>
        </div>

        <div class="table-footnote">
          <strong>✈️ City Airports Also Covered:</strong> London City Airport (LCY) &amp; UK city airports are also covered 24/7. Travelling somewhere else? Check any UK postcode on our <a href="${escapeHtml(mainPrimary)}/" target="_blank" rel="noopener noreferrer">live start-to-end map calculator on josruralcars.co.uk</a> (£2.50/mile out of area).
        </div>

        <div class="policy-notice-box" role="note" aria-label="All-Inclusive Fares, City Airports Coverage, Airport Waiting and Cancellation Policy">
          <div><strong>✈️ City Airports Also Covered:</strong> We cover Luton (LTN), Stansted (STN), Heathrow (LHR), Gatwick (LGW), <strong>London City Airport (LCY)</strong>, Manchester (MAN) &amp; all UK city airports 24/7.</div>
          <div><strong>✅ All-Inclusive Fares:</strong> All quoted booking fares are fully inclusive, covering any applicable pick-up and drop-off point charges at airports where these services are available. No additional charges will apply for these services.</div>
          <div><strong>⏱️ Airport Waiting Policy:</strong> Drivers wait up to <strong>45 minutes</strong> at the airport after landing. After 45 minutes, waiting charges apply.</div>
          <div><strong>🚫 Cancellation Policy:</strong> <strong>No cancellations allowed 24hrs before your booking.</strong> Extenuating circumstances require a call 📞 to our Bookings Office/Department (<a href="${BRAND_CONTACT.landline1Href}"><strong>${BRAND_CONTACT.landline1Display}</strong></a> / <a href="${BRAND_CONTACT.landline2Href}"><strong>${BRAND_CONTACT.landline2Display}</strong></a>) for confirmation.</div>
        </div>
      </div>
    </section>

    <!-- Fleet Showcase -->
    <section class="section section-tint" id="fleet">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">CLEAN, MODERN &amp; LICENSED VEHICLES</span>
          <h2>Standard Cars</h2>
          <p>Clean, reliable 4 Seater, Estate Car, 6 Seater, and 8 Seater cars driven by licensed local drivers.</p>
        </div>
        <div class="fleet-grid">
          ${fleetHtml}
        </div>

        <div class="exec-fleet-banner" id="executive-class">
          <span class="exec-kicker">★ EXECUTIVE CLASS PORTION</span>
          <h2>Executive Class Cars</h2>
          <p>Upgraded executive class cars &bull; <strong>+£20.50</strong> for 4 Seater, Estate Car &amp; 6 Seater &bull; <strong>+£30.75</strong> for 8 Seater</p>
        </div>
        <div class="fleet-grid">
          ${executiveFleetHtml}
        </div>
      </div>
    </section>

    <!-- Areas Covered -->
    <section class="section" id="areas">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">EVERY STREET, STATION &amp; NEIGHBOURING VILLAGE</span>
          <h2>${escapeHtml(site.areasTitle)}</h2>
          <p>${escapeHtml(site.areasSubtitle)}</p>
        </div>
        <div class="areas-grid">
          ${areasHtml}
        </div>
      </div>
    </section>

    <!-- Local Service Highlights -->
    <section class="section section-tint">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">LOCAL COVERAGE &amp; STANDARDS</span>
          <h2>Why ${escapeHtml(site.townName)} Passengers Choose Jo's Rural Cars</h2>
          <p>Licensed Central Bedfordshire private hire service with fixed inclusive fares, flight monitoring, and 24/7 local dispatch.</p>
        </div>
        <div class="reviews-grid">
          ${testimonialsHtml}
        </div>
      </div>
    </section>

    <!-- Official Dual-Domain Authority Band -->
    <section class="authority-band">
      <div class="container authority-inner">
        <div>
          <span class="eyebrow eyebrow-light">OFFICIAL JO'S RURAL CARS CENTRAL BEDFORDSHIRE</span>
          <h2>Book Directly Through Our Two Main Websites</h2>
          <p>
            This dedicated ${escapeHtml(site.townName)} website is operated directly by <strong>${escapeHtml(BRAND_CONTACT.parentName)}</strong>.
            For live start-to-end map mileage, Stripe online checkout, live ride tracking, and your customer dashboard, visit either of our main websites or ring our local landlines anytime.
          </p>
          <div class="authority-links">
            <a href="${escapeHtml(mainPrimary)}/" target="_blank" rel="noopener noreferrer" class="btn btn-accent btn-lg">
              🌐 Visit josruralcars.co.uk
            </a>
            <a href="${escapeHtml(mainSecondary)}/" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-lg">
              🌍 Visit josruralcars.com
            </a>
          </div>
        </div>
        <div class="authority-phones-card">
          <h3>24/7 Friendly Local Dispatch</h3>
          <a href="${BRAND_CONTACT.landline1Href}" class="big-phone">📞 ${BRAND_CONTACT.landline1Display}</a>
          <span class="big-phone-sub">${escapeHtml(BRAND_CONTACT.landline1Label)}</span>
          <a href="${BRAND_CONTACT.landline2Href}" class="big-phone">📞 ${BRAND_CONTACT.landline2Display}</a>
          <span class="big-phone-sub">${escapeHtml(BRAND_CONTACT.landline2Label)}</span>
          <a href="${BRAND_CONTACT.whatsappHref}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-block">
            💬 WhatsApp: ${BRAND_CONTACT.whatsappDisplay}
          </a>
          <div class="authority-emails-list" aria-label="Department email addresses">
            <a href="mailto:${BRAND_CONTACT.emails.booking}">🚕 <strong>Bookings:</strong> ${BRAND_CONTACT.emails.booking}</a>
            <a href="mailto:${BRAND_CONTACT.emails.info}">ℹ️ <strong>Info:</strong> ${BRAND_CONTACT.emails.info}</a>
            <a href="mailto:${BRAND_CONTACT.emails.accounts}">🧾 <strong>Accounts:</strong> ${BRAND_CONTACT.emails.accounts}</a>
            <a href="mailto:${BRAND_CONTACT.emails.complaint}">📝 <strong>Complaints:</strong> ${BRAND_CONTACT.emails.complaint}</a>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ Section -->
    <section class="section" id="faq">
      <div class="container narrow">
        <div class="section-head">
          <span class="eyebrow">HELPFUL LOCAL ANSWERS</span>
          <h2>${escapeHtml(site.townName)} Taxi &amp; Airport FAQs</h2>
          <p>Clear answers about pickups, train stations, airport waiting times, and fixed fares around ${escapeHtml(site.townName)}.</p>
        </div>
        <div class="faq-list">
          ${faqsHtml}
        </div>
      </div>
    </section>

    <!-- Popular Local Searches & Direct Booking Links -->
    <section class="section section-tint" id="popular-searches">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">QUICK LOCAL SHORTCUTS</span>
          <h2>Popular ${escapeHtml(site.townName)} Taxi &amp; Airport Searches</h2>
          <p>Tap any popular local service below to jump straight into our live route calculator on josruralcars.co.uk.</p>
        </div>
        <div class="search-pills-wrap">
            ${popularSearchPillsHtml}
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <div class="footer-brand">
          <img src="./assets/images/logo.png" loading="lazy" alt="${escapeHtml(BRAND_CONTACT.parentName)} Logo" />
          <div>
            <strong>${escapeHtml(site.brandTitle)}</strong>
            <span>Operated by ${escapeHtml(BRAND_CONTACT.parentName)}</span>
          </div>
        </div>
        <p class="footer-desc">${escapeHtml(site.metaDescription)}</p>
      </div>

      <div>
        <h4>Main Booking Websites</h4>
        <ul>
          <li><a href="${escapeHtml(mainPrimary)}/" target="_blank" rel="noopener noreferrer">josruralcars.co.uk — UK Booking Engine</a></li>
          <li><a href="${escapeHtml(mainSecondary)}/" target="_blank" rel="noopener noreferrer">josruralcars.com — Official Global Site</a></li>
          <li><a href="${escapeHtml(mainPrimary)}/#airports" target="_blank" rel="noopener noreferrer">All UK &amp; City Airport Guides (incl. London City LCY)</a></li>
          <li><a href="${escapeHtml(mainPrimary)}/#pay-link" target="_blank" rel="noopener noreferrer">🔗 Pay Booking via Payment Link</a></li>
          <li><a href="${escapeHtml(mainPrimary)}/#central-beds-corridors" target="_blank" rel="noopener noreferrer">Central Bedfordshire Coverage</a></li>
        </ul>
      </div>

      <div>
        <h4>7 Local Town Websites</h4>
        <ul>
            ${networkLinksHtml}
        </ul>
      </div>

      <div>
        <h4>24/7 Local Dispatch</h4>
        <ul>
          <li><a href="${BRAND_CONTACT.landline1Href}">📞 ${BRAND_CONTACT.landline1Display}</a></li>
          <li><a href="${BRAND_CONTACT.landline2Href}">📞 ${BRAND_CONTACT.landline2Display}</a></li>
          <li><a href="${BRAND_CONTACT.whatsappHref}" target="_blank" rel="noopener noreferrer">💬 ${BRAND_CONTACT.whatsappDisplay}</a></li>
          <li><a href="mailto:${BRAND_CONTACT.emails.booking}">🚕 Bookings: ${BRAND_CONTACT.emails.booking}</a></li>
          <li><a href="mailto:${BRAND_CONTACT.emails.info}">ℹ️ Info: ${BRAND_CONTACT.emails.info}</a></li>
          <li><a href="mailto:${BRAND_CONTACT.emails.accounts}">🧾 Accounts: ${BRAND_CONTACT.emails.accounts}</a></li>
          <li><a href="mailto:${BRAND_CONTACT.emails.complaint}">📝 Complaints: ${BRAND_CONTACT.emails.complaint}</a></li>
          <li><a href="${escapeHtml(BRAND_CONTACT.googleMapsUrl)}" target="_blank" rel="noopener noreferrer">📍 ${escapeHtml(BRAND_CONTACT.officeAddress)} (Google Maps ↗)</a></li>
        </ul>
      </div>
    </div>

    <div class="container footer-bottom">
      <span>© 2026 ${escapeHtml(BRAND_CONTACT.parentName)}. Licensed Central Bedfordshire Private Hire &amp; Airport Transfers.</span>
      <div class="footer-bottom-right">
        <span>£15.38 Local Minimum • £2.50/mile Out-of-Area • 24/7 UK Dispatch</span>
        ${socialLinksHtml}
      </div>
    </div>
  </footer>

  <!-- Sticky Mobile Bottom Quick-Action Bar (Thumb-Friendly UX) -->
  <nav class="mobile-sticky-bar" aria-label="Quick Contact Actions">
    <a href="${primaryPhone.href}" class="msb-btn msb-call">📞 Call Now</a>
    <a href="${BRAND_CONTACT.whatsappHref}" target="_blank" rel="noopener noreferrer" class="msb-btn msb-wa">💬 WhatsApp</a>
    <a href="#quoteCard" class="msb-btn msb-quote">🚕 Get Quote</a>
  </nav>

  <!-- Google-Safe Main Website Booking Hub Banner -->
  <div id="mainSiteRedirectBanner" class="redirect-toast" role="region" aria-label="Main Booking Website">
    <div class="redirect-toast-copy">
      <strong>Jo's Rural Cars Main Booking Hub</strong>
      <span>Book online with live map &amp; instant confirmation at www.josruralcars.co.uk</span>
    </div>
    <div class="redirect-toast-actions">
      <a id="redirectGoNow" href="${mainPrimary}/?utm_source=${encodeURIComponent(site.slug)}&amp;utm_medium=town-banner" class="btn btn-accent btn-sm">Book on Main Site →</a>
      <button type="button" id="redirectStayBtn" class="redirect-stay-btn" aria-label="Dismiss banner">Dismiss</button>
    </div>
  </div>

  <script>
    window.CORRIDOR_SITE_DATA = ${JSON.stringify({
      slug: site.slug,
      mainPrimaryUrl: mainPrimary,
      routes: site.routes,
      multipliers: { sedan: 1.0, estate: 1.15, executive: 1.25, mpv: 1.55 }
    })};
  </script>
  <script src="./app.js" defer></script>
</body>
</html>
`;
}

export function renderStylesCss(site) {
  const { primary, primaryLight, surface, surfaceTint, accent, accentText, highlight } = site.theme;
  return `/* ${site.brandTitle} — Environment-Matched, User-Friendly Responsive Stylesheet */
:root {
  --primary: ${primary};
  --primary-light: ${primaryLight};
  --surface: ${surface};
  --surface-tint: ${surfaceTint};
  --card: #ffffff;
  --accent: ${accent};
  --accent-text: ${accentText};
  --highlight: ${highlight};
  --ink: #13202c;
  --muted: #4a5b6c;
  --border: rgba(19, 32, 44, 0.11);
  --radius: 16px;
  --shadow-sm: 0 4px 16px rgba(15, 28, 42, 0.06);
  --shadow-md: 0 14px 36px rgba(15, 28, 42, 0.11);
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; font-size: 16px; }
body {
  margin: 0;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--ink);
  background: var(--surface);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
img { max-width: 100%; display: block; }
a { color: inherit; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; border-radius: 6px; }

.skip-link {
  position: absolute;
  left: -999px;
  top: 8px;
  background: var(--primary);
  color: #fff;
  padding: 10px 16px;
  border-radius: 8px;
  z-index: 200;
  font-weight: 700;
  text-decoration: none;
}
.skip-link:focus { left: 12px; }

.container { width: min(1200px, 92%); margin: 0 auto; }
.container.narrow { width: min(860px, 92%); }

/* Top Authority Strip */
.top-strip {
  background: var(--primary);
  color: rgba(255, 255, 255, 0.88);
  font-size: 0.84rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}
.top-strip-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 9px 0;
  flex-wrap: wrap;
}
.top-strip a { color: #fde68a; text-decoration: none; }
.top-strip a:hover { text-decoration: underline; }
.top-strip-contacts { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; font-weight: 700; }
.top-phone-primary { color: #fff !important; }
.social-border-links {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.social-icon-btn {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.38);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.22);
  color: #fff !important;
  text-decoration: none !important;
  transition: transform 0.16s ease, filter 0.16s ease;
}
.social-icon-btn:hover {
  transform: translateY(-1px) scale(1.06);
  filter: brightness(1.1);
}
.social-ig { background: linear-gradient(135deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%); }
.social-fb { background: #1877f2; }
.social-tt { background: #010101; }

/* Sticky Header */
.site-header {
  position: sticky;
  top: 0;
  z-index: 60;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
}
.brand { display: flex; align-items: center; gap: 12px; text-decoration: none; }
.brand-logo { width: 46px; height: 46px; border-radius: 12px; object-fit: contain; }
.brand-title {
  display: block;
  font-family: 'Fraunces', Georgia, serif;
  font-weight: 700;
  font-size: 1.12rem;
  color: var(--primary);
  line-height: 1.15;
}
.brand-sub {
  display: block;
  font-size: 0.69rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--muted);
}
.main-nav { display: flex; gap: 22px; }
.main-nav a {
  text-decoration: none;
  font-weight: 600;
  font-size: 0.94rem;
  color: var(--ink);
  padding: 6px 2px;
}
.main-nav a:hover { color: var(--highlight); }

.header-cta { display: flex; align-items: center; gap: 12px; }
.header-call-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 14px;
  border-radius: 12px;
  background: var(--surface-tint);
  border: 1px solid var(--border);
  text-decoration: none;
  line-height: 1.18;
}
.header-call-pill small { display: block; font-size: 0.68rem; font-weight: 700; color: var(--muted); }
.header-call-pill strong { display: block; font-size: 0.95rem; color: var(--primary); }
.call-dot { width: 9px; height: 9px; border-radius: 50%; background: #16a34a; box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.2); flex-shrink: 0; }

.mobile-toggle {
  display: none;
  background: var(--surface-tint);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px;
  cursor: pointer;
}
.mobile-toggle span { display: block; width: 22px; height: 2.5px; background: var(--primary); margin: 4px 0; border-radius: 2px; }
.mobile-drawer {
  display: none;
  flex-direction: column;
  gap: 6px;
  padding: 16px 4% 20px;
  background: #fff;
  border-top: 1px solid var(--border);
}
.mobile-drawer.open { display: flex; }
.mobile-drawer > a { text-decoration: none; font-weight: 700; font-size: 1rem; padding: 10px 6px; border-bottom: 1px solid var(--border); }
.drawer-call-box { display: flex; flex-direction: column; gap: 8px; padding-top: 12px; }

/* Buttons — Big Comfortable Tap Targets */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 11px 20px;
  border-radius: 12px;
  font-family: inherit;
  font-weight: 700;
  font-size: 0.95rem;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: transform 0.16s ease, box-shadow 0.16s ease, background 0.16s ease;
}
.btn:hover { transform: translateY(-1px); }
.btn-lg { min-height: 50px; padding: 13px 24px; font-size: 1rem; }
.btn-sm { min-height: 38px; padding: 7px 14px; font-size: 0.85rem; border-radius: 9px; }
.btn-block { width: 100%; }
.btn-accent { background: var(--accent); color: var(--accent-text); box-shadow: 0 8px 20px rgba(0, 0, 0, 0.18); }
.btn-primary { background: var(--primary); color: #fff; box-shadow: 0 6px 16px rgba(15, 28, 42, 0.18); }
.btn-primary:hover { background: var(--primary-light); }
.btn-outline { background: transparent; color: var(--primary); border: 1.5px solid var(--primary); }
.btn-outline:hover { background: var(--primary); color: #fff; }
.btn-glass { background: rgba(255, 255, 255, 0.16); color: #fff; border: 1.5px solid rgba(255, 255, 255, 0.36); backdrop-filter: blur(6px); }
.btn-whatsapp { background: #15803d; color: #fff; }

/* Hero */
.hero {
  background-size: cover;
  background-position: center;
  color: #fff;
  padding: 52px 0 60px;
}
.hero-grid {
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  gap: 34px;
  align-items: center;
}
.hero-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.28);
  color: #fef3c7;
  padding: 7px 15px;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 700;
  margin-bottom: 16px;
  backdrop-filter: blur(8px);
}
.pulse-dot { width: 8px; height: 8px; border-radius: 50%; background: #4ade80; box-shadow: 0 0 0 4px rgba(74, 222, 128, 0.28); }
.hero h1 {
  font-family: 'Fraunces', Georgia, serif;
  font-size: clamp(2.05rem, 3.6vw, 3.1rem);
  line-height: 1.13;
  margin: 0 0 16px;
  letter-spacing: -0.01em;
}
.hero-lead { font-size: 1.06rem; color: rgba(255, 255, 255, 0.92); margin: 0 0 20px; max-width: 58ch; }
.hero-reassurance {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  font-size: 0.9rem;
  font-weight: 600;
  color: #fef3c7;
  margin-bottom: 24px;
}
.hero-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 26px; }
.hero-metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.metric-card {
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(8px);
  border-radius: 12px;
  padding: 12px 10px;
  text-align: center;
}
.metric-val { font-family: 'Fraunces', Georgia, serif; font-size: 1.25rem; font-weight: 700; color: #fef3c7; }
.metric-lbl { font-size: 0.76rem; color: rgba(255, 255, 255, 0.86); }

/* User-Friendly Instant Quote Card */
.quote-card {
  background: #fff;
  color: var(--ink);
  border-radius: 22px;
  padding: 26px;
  box-shadow: 0 24px 56px rgba(8, 16, 28, 0.34);
  border: 1px solid rgba(255, 255, 255, 0.6);
}
.quote-kicker {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: var(--highlight);
  margin-bottom: 4px;
}
.quote-header h2 { font-family: 'Fraunces', Georgia, serif; font-size: 1.45rem; margin: 0 0 4px; color: var(--primary); }
.quote-header p { margin: 0 0 14px; font-size: 0.88rem; color: var(--muted); }

/* 1-Tap Quick Chips */
.quick-chips-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 14px;
}
.quick-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 11px;
  border-radius: 999px;
  border: 1.5px solid var(--border);
  background: var(--surface);
  color: var(--ink);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}
.quick-chip:hover { border-color: var(--primary); background: var(--surface-tint); }
.quick-chip.active { background: var(--primary); color: #fff; border-color: var(--primary); }

.quote-form { display: flex; flex-direction: column; gap: 12px; }
.field { display: flex; flex-direction: column; gap: 5px; }
.field label { font-size: 0.82rem; font-weight: 700; color: var(--primary); }
.field input, .field select {
  min-height: 44px;
  padding: 10px 12px;
  border: 1.5px solid var(--border);
  border-radius: 10px;
  font-family: inherit;
  font-size: 0.93rem;
  color: var(--ink);
  background: #fff;
}
.field input:focus, .field select:focus { outline: none; border-color: var(--highlight); box-shadow: 0 0 0 3px rgba(27, 94, 66, 0.12); }
.field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

/* Interactive 4-Vehicle Selector Buttons */
.veh-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; }
.veh-pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 9px 6px;
  border-radius: 11px;
  border: 1.5px solid var(--border);
  background: var(--surface);
  color: var(--ink);
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s ease;
}
.veh-pill:hover { border-color: var(--primary); }
.veh-pill.active {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
  box-shadow: 0 6px 14px rgba(15, 28, 42, 0.18);
}
.veh-name { font-size: 0.76rem; font-weight: 800; }
.veh-pax { font-size: 0.68rem; opacity: 0.8; }
.veh-fare { font-size: 0.96rem; font-weight: 800; color: var(--highlight); }
.veh-pill.active .veh-fare { color: #fde68a; }

.fare-preview-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  background: var(--surface-tint);
  border: 1.5px solid var(--border);
  border-radius: 13px;
  padding: 13px 15px;
}
.fp-left { min-width: 0; }
.fp-route-line { display: block; font-size: 0.85rem; font-weight: 800; color: var(--primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fp-label { display: block; font-size: 0.78rem; font-weight: 600; color: var(--muted); }
.fp-price { font-family: 'Fraunces', Georgia, serif; font-size: 1.85rem; font-weight: 700; color: var(--primary); flex-shrink: 0; }

.quote-call-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
  font-size: 0.82rem;
  color: var(--muted);
  text-align: center;
}
.quote-call-links { display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; font-weight: 700; }
.quote-call-links a { text-decoration: none; color: var(--primary); }
.quote-call-links a:hover { color: var(--highlight); text-decoration: underline; }

/* Environment Facts Strip */
.env-strip {
  background: #fff;
  border-bottom: 1px solid var(--border);
  padding: 20px 0;
}
.env-facts-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.env-fact-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 13px;
  background: var(--surface);
  border: 1px solid var(--border);
}
.env-fact-icon { font-size: 1.6rem; flex-shrink: 0; }
.env-fact-label { display: block; font-size: 0.73rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
.env-fact-value { display: block; font-size: 0.92rem; color: var(--primary); }

/* Sections */
.section { padding: 68px 0; }
.section-tint { background: var(--surface-tint); }
.section-head { text-align: center; max-width: 740px; margin: 0 auto 38px; }
.eyebrow {
  display: inline-block;
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.11em;
  color: var(--highlight);
  margin-bottom: 8px;
}
.eyebrow-light { color: #fde68a; }
.section-head h2 {
  font-family: 'Fraunces', Georgia, serif;
  font-size: clamp(1.7rem, 2.8vw, 2.3rem);
  margin: 0 0 10px;
  color: var(--primary);
  line-height: 1.2;
}
.section-head p { margin: 0; color: var(--muted); font-size: 1rem; }

/* 3 Easy Steps */
.steps-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.step-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 26px 24px;
  box-shadow: var(--shadow-sm);
}
.step-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--primary);
  color: #fde68a;
  font-family: 'Fraunces', Georgia, serif;
  font-size: 1.2rem;
  font-weight: 700;
  margin-bottom: 14px;
}
.step-card h3 { margin: 0 0 8px; font-size: 1.12rem; color: var(--primary); }
.step-card p { margin: 0; font-size: 0.94rem; color: var(--muted); }

/* Local Highlights */
.highlights-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
.highlight-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 24px;
  box-shadow: var(--shadow-sm);
}
.highlight-icon { font-size: 1.9rem; margin-bottom: 10px; }
.highlight-card h3 { margin: 0 0 8px; font-size: 1.05rem; color: var(--primary); }
.highlight-card p { margin: 0; font-size: 0.92rem; color: var(--muted); }

/* Route Filter Tabs & Responsive Fares Table */
.route-filter-tabs {
  display: flex;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}
.filter-tab {
  min-height: 42px;
  padding: 9px 18px;
  border-radius: 999px;
  border: 1.5px solid var(--border);
  background: #fff;
  color: var(--ink);
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
}
.filter-tab.active { background: var(--primary); color: #fff; border-color: var(--primary); }

.table-wrap {
  background: var(--card);
  border-radius: var(--radius);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}
.fares-table { width: 100%; border-collapse: collapse; }
.fares-table th, .fares-table td {
  padding: 15px 18px;
  text-align: left;
  border-bottom: 1px solid var(--border);
  font-size: 0.94rem;
}
.fares-table th {
  background: var(--primary);
  color: #fff;
  font-size: 0.85rem;
  letter-spacing: 0.04em;
}
.fares-table tbody tr:hover { background: var(--surface); }
.fares-table tr:last-child td { border-bottom: none; }
.fares-table tr.is-hidden { display: none; }
.route-type-tag {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 999px;
  margin-bottom: 4px;
}
.route-type-local { background: #dcfce7; color: #166534; }
.route-type-airport { background: #e0ecff; color: #1e40af; }
.route-arrow { color: var(--accent); font-weight: 800; margin: 0 5px; }
.fare-cell { font-family: 'Fraunces', Georgia, serif; font-size: 1.08rem; font-weight: 700; color: var(--primary); }
.muted { color: var(--muted); }
.table-footnote { text-align: center; margin-top: 18px; font-size: 0.94rem; color: var(--muted); }
.table-footnote a { color: var(--highlight); font-weight: 700; }

.policy-notice-box {
  margin-top: 16px;
  padding: 14px 18px;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  border-radius: 12px;
  color: #78350f;
  font-size: 0.86rem;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.class-toggle-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 8px;
}
.class-toggle-btn {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1.5px solid var(--border);
  background: #fff;
  color: var(--ink);
  font-weight: 700;
  font-size: 0.78rem;
  cursor: pointer;
}
.class-toggle-btn.active {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}
.exec-fleet-banner {
  margin: 44px 0 22px;
  padding: 20px 24px;
  background: linear-gradient(135deg, #0b1630 0%, #172546 100%);
  border: 1px solid rgba(222, 177, 59, 0.45);
  border-radius: 16px;
  color: #fff;
}
.exec-kicker {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: #deb13b;
  color: #0b1630;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  margin-bottom: 6px;
}
.exec-fleet-banner h2 { margin: 0 0 4px; color: #fff; font-size: clamp(1.35rem, 2.4vw, 1.8rem); }
.exec-fleet-banner p { margin: 0; color: #fde68a; font-size: 0.92rem; }
.fleet-card-exec { border: 1.5px solid rgba(222, 177, 59, 0.55); background: #fffdf5; }
.fleet-img-exec { background: #141820; }
.fleet-badge-exec { background: #deb13b !important; color: #0b1630 !important; }

/* Fleet Cards */
.fleet-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
.fleet-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-sm);
}
.fleet-img-wrap { position: relative; height: 175px; overflow: hidden; background: var(--primary); }
.fleet-img-wrap img { width: 100%; height: 100%; object-fit: cover; }
.fleet-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: var(--primary);
  color: #fde68a;
  padding: 5px 12px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 0.8rem;
}
.fleet-body { padding: 20px; display: flex; flex-direction: column; flex: 1; }
.fleet-body h3 { margin: 0 0 2px; font-size: 1.1rem; color: var(--primary); }
.fleet-model { margin: 0 0 10px; font-size: 0.84rem; color: var(--muted); }
.fleet-specs { display: flex; flex-direction: column; gap: 4px; font-size: 0.85rem; font-weight: 600; margin-bottom: 10px; }
.fleet-perks { list-style: none; padding: 0; margin: 0 0 16px; font-size: 0.84rem; color: var(--muted); flex: 1; }
.fleet-perks li { margin-bottom: 4px; }

/* Areas Covered */
.areas-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.area-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: var(--shadow-sm);
}
.area-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
.area-card h3 { margin: 0; font-size: 1rem; color: var(--primary); }
.postcode-pill {
  background: var(--surface-tint);
  border: 1px solid var(--border);
  color: var(--primary);
  font-size: 0.74rem;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  white-space: nowrap;
}
.area-card p { margin: 0; font-size: 0.88rem; color: var(--muted); flex: 1; }
.area-link { font-size: 0.88rem; font-weight: 700; color: var(--highlight); text-decoration: none; }
.area-link:hover { text-decoration: underline; }

/* Reviews */
.reviews-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.review-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: var(--shadow-sm);
}
.stars { color: var(--accent); letter-spacing: 2px; font-size: 1.1rem; }
.review-quote { margin: 0; font-size: 0.95rem; color: var(--ink); flex: 1; }
.review-meta strong { display: block; color: var(--primary); font-size: 0.94rem; }
.review-meta span { font-size: 0.82rem; color: var(--muted); }

/* Dual-Domain Authority Band */
.authority-band {
  background: linear-gradient(125deg, var(--primary) 0%, var(--primary-light) 100%);
  color: #fff;
  padding: 64px 0;
}
.authority-inner { display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 32px; align-items: center; }
.authority-band h2 { font-family: 'Fraunces', Georgia, serif; font-size: 2rem; margin: 4px 0 12px; }
.authority-band p { color: rgba(255, 255, 255, 0.88); margin: 0 0 22px; }
.authority-links { display: flex; gap: 12px; flex-wrap: wrap; }
.authority-phones-card {
  background: rgba(255, 255, 255, 0.10);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 18px;
  padding: 24px;
}
.authority-phones-card h3 { margin: 0 0 12px; font-family: 'Fraunces', Georgia, serif; color: #fde68a; }
.big-phone { display: block; font-size: 1.38rem; font-weight: 800; color: #fff; text-decoration: none; margin-top: 8px; }
.big-phone-sub { display: block; font-size: 0.8rem; color: rgba(255, 255, 255, 0.8); margin-bottom: 6px; }
.authority-emails-list { display: flex; flex-direction: column; gap: 6px; margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(255, 255, 255, 0.16); font-size: 0.82rem; }
.authority-emails-list a { color: #e2e8f0; text-decoration: none; word-break: break-word; }
.authority-emails-list a:hover { color: #fde68a; text-decoration: underline; }
.authority-phones-card .btn-whatsapp { margin-top: 12px; }

/* FAQs */
.faq-list { display: flex; flex-direction: column; gap: 12px; }
.faq-item { background: var(--card); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; box-shadow: var(--shadow-sm); }
.faq-trigger {
  width: 100%;
  background: none;
  border: none;
  padding: 19px 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  text-align: left;
  font-family: inherit;
  font-weight: 700;
  font-size: 1.02rem;
  color: var(--primary);
  cursor: pointer;
}
.faq-panel { display: none; padding: 0 22px 20px; color: var(--muted); font-size: 0.96rem; }
.faq-panel p { margin: 0; }
.faq-item.open .faq-panel { display: block; }
.faq-item.open .faq-chevron { transform: rotate(180deg); }

/* Popular Local Searches Pills */
.search-pills-wrap {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}
.search-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 15px;
  border-radius: 999px;
  background: var(--card);
  border: 1px solid var(--border);
  color: var(--primary);
  font-size: 0.86rem;
  font-weight: 700;
  text-decoration: none;
  box-shadow: var(--shadow-sm);
  transition: transform 0.14s ease, border-color 0.14s ease, background 0.14s ease;
}
.search-pill:hover {
  transform: translateY(-1px);
  border-color: var(--primary);
  background: var(--primary);
  color: #fff;
}

/* Footer */
.site-footer { background: var(--primary); color: rgba(255, 255, 255, 0.85); padding: 56px 0 28px; }
.footer-grid { display: grid; grid-template-columns: 1.3fr 1fr 1.1fr 0.9fr; gap: 28px; padding-bottom: 36px; border-bottom: 1px solid rgba(255, 255, 255, 0.14); }
.footer-brand { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.footer-brand img { width: 44px; height: 44px; border-radius: 10px; }
.footer-brand strong { display: block; color: #fff; font-family: 'Fraunces', Georgia, serif; }
.footer-brand span { font-size: 0.8rem; color: #fde68a; }
.footer-desc { font-size: 0.88rem; margin: 0; color: rgba(255, 255, 255, 0.76); }
.site-footer h4 { color: #fff; margin: 0 0 12px; font-size: 0.96rem; }
.site-footer ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; font-size: 0.88rem; }
.site-footer a { color: rgba(255, 255, 255, 0.86); text-decoration: none; }
.site-footer a:hover { color: #fde68a; text-decoration: underline; }
.network-current { color: #fde68a; font-weight: 700; }
.footer-bottom { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding-top: 20px; font-size: 0.82rem; color: rgba(255, 255, 255, 0.72); }
.footer-bottom-right { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }

/* Sticky Mobile Bottom Bar */
.mobile-sticky-bar {
  display: none;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 80;
  background: rgba(255, 255, 255, 0.98);
  border-top: 1px solid var(--border);
  box-shadow: 0 -8px 24px rgba(15, 28, 42, 0.12);
  padding: 8px 10px;
  gap: 8px;
}
.msb-btn {
  flex: 1;
  min-height: 44px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.84rem;
  text-decoration: none;
}
.msb-call { background: var(--primary); color: #fff; }
.msb-wa { background: #15803d; color: #fff; }
.msb-quote { background: var(--accent); color: var(--accent-text); }

/* SEO-Safe Main Website Auto-Redirect Toast */
.redirect-toast {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 160;
  max-width: 410px;
  background: var(--primary);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 14px;
  padding: 14px 16px;
  box-shadow: 0 18px 42px rgba(10, 20, 34, 0.34);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.redirect-toast[hidden] { display: none !important; }
.redirect-toast-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 0.88rem;
  line-height: 1.4;
}
.redirect-toast-copy strong {
  font-size: 0.94rem;
  color: #fff;
}
.redirect-toast-copy span {
  color: rgba(255, 255, 255, 0.88);
}
.redirect-toast-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.redirect-stay-btn {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 999px;
  padding: 7px 14px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}
.redirect-stay-btn:hover {
  background: rgba(255, 255, 255, 0.24);
}
@media (max-width: 860px) {
  .redirect-toast {
    left: 12px;
    right: 12px;
    bottom: 74px;
    max-width: none;
  }
}

/* Responsive Breakpoints */
@media (max-width: 1040px) {
  .hero-grid, .authority-inner { grid-template-columns: 1fr; }
  .env-facts-grid, .highlights-grid, .fleet-grid, .areas-grid { grid-template-columns: repeat(2, 1fr); }
  .steps-grid, .reviews-grid { grid-template-columns: 1fr; }
  .footer-grid { grid-template-columns: repeat(2, 1fr); }
  .main-nav, .header-cta { display: none; }
  .mobile-toggle { display: block; }
}

@media (max-width: 860px) {
  body { padding-bottom: 66px; }
  .mobile-sticky-bar { display: flex; }
}

/* Mobile Card Layout for Fares Table — Zero Awkward Horizontal Scroll! */
@media (max-width: 760px) {
  .fares-table thead { display: none; }
  .fares-table, .fares-table tbody, .fares-table tr, .fares-table td { display: block; width: 100%; }
  .fares-table tbody tr {
    padding: 16px;
    border-bottom: 6px solid var(--surface-tint);
  }
  .fares-table td {
    padding: 6px 0;
    border: none;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .fares-table td::before {
    content: attr(data-label);
    font-weight: 700;
    font-size: 0.82rem;
    color: var(--muted);
  }
  .fares-table td:first-child { display: block; padding-bottom: 10px; border-bottom: 1px solid var(--border); margin-bottom: 6px; }
  .fares-table td:first-child::before { display: none; }
  .fares-table td:last-child { padding-top: 10px; }
  .fares-table td:last-child::before { display: none; }
  .fares-table td:last-child .btn { width: 100%; }
}

@media (max-width: 600px) {
  .hero { padding: 34px 0 44px; }
  .quote-card { padding: 20px 16px; }
  .hero-metrics, .veh-grid { grid-template-columns: repeat(2, 1fr); }
  .env-facts-grid, .highlights-grid, .fleet-grid, .areas-grid, .footer-grid, .field-row { grid-template-columns: 1fr; }
  .top-strip-inner { justify-content: center; text-align: center; }
}
`;
}

export function renderAppJs() {
  return `(() => {
  const data = window.CORRIDOR_SITE_DATA || {};
  const routes = Array.isArray(data.routes) ? data.routes : [];
  const multipliers = data.multipliers || { sedan: 1.0, estate: 1.15, executive: 1.25, mpv: 1.55 };

  const routeSelect = document.getElementById('quickRouteSelect');
  const pickupEl = document.getElementById('quotePickup');
  const dropoffEl = document.getElementById('quoteDropoff');
  const passengersEl = document.getElementById('quotePassengers');
  const vehicleHiddenEl = document.getElementById('quoteVehicle');
  const routeLineEl = document.getElementById('fpRouteLine');
  const summaryEl = document.getElementById('fpRouteSummary');
  const priceEl = document.getElementById('fpEstimatedPrice');
  const form = document.getElementById('corridorQuoteForm');
  const quickChips = document.querySelectorAll('.quick-chip');
  const vehPills = document.querySelectorAll('.veh-pill');
  const classToggleBtns = document.querySelectorAll('.class-toggle-btn');

  const FARE_MARKUP_MULTIPLIER = 1.025;
  const EXEC_SURCHARGES = { sedan: 20, estate: 20, executive: 20, mpv: 30 };
  const EXEC_VEHICLE_IDS = { sedan: 'exec_sedan', estate: 'exec_estate', executive: 'exec_6seater', mpv: 'exec_mpv' };

  let selectedVehicle = 'sedan';
  let serviceClass = 'standard';

  function applyFareMarkup(rawAmount) {
    const rawPence = Math.round(Number(rawAmount || 0) * 100);
    return Math.floor((rawPence * 1025 + 500) / 1000) / 100;
  }

  function formatGbp(amount) {
    return \`£\${Number(amount || 0).toFixed(2)}\`;
  }

  function getRouteFare(routeObj, vehKey) {
    if (!routeObj) return null;
    let base;
    if (routeObj.fares && typeof routeObj.fares[vehKey] === 'number') {
      base = routeObj.fares[vehKey];
    } else {
      const mult = multipliers[vehKey] || 1.0;
      base = Math.round(routeObj.fare * mult);
    }
    const surcharge = serviceClass === 'executive' ? (EXEC_SURCHARGES[vehKey] || 20) : 0;
    return applyFareMarkup(base + surcharge);
  }

  function updateVehicleButtonPrices(routeObj) {
    Object.keys(multipliers).forEach((vehKey) => {
      const el = document.querySelector(\`[data-veh-fare="\${vehKey}"]\`);
      if (!el) return;
      const fare = getRouteFare(routeObj, vehKey);
      el.textContent = fare !== null ? formatGbp(fare) : 'Map';
    });
  }

  function setVehicle(vehKey) {
    selectedVehicle = vehKey;
    if (vehicleHiddenEl) vehicleHiddenEl.value = vehKey;
    vehPills.forEach((btn) => {
      const active = btn.getAttribute('data-vehicle') === vehKey;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    updateEstimate();
  }

  function highlightQuickChip(routeIdx) {
    quickChips.forEach((chip) => {
      const idx = Number(chip.getAttribute('data-route-index'));
      chip.classList.toggle('active', idx === Number(routeIdx));
    });
  }

  function selectRouteIndex(idx) {
    const r = routes[Number(idx)];
    if (!r) return;
    if (routeSelect) routeSelect.value = String(idx);
    if (pickupEl) pickupEl.value = r.from;
    if (dropoffEl) dropoffEl.value = r.to;
    highlightQuickChip(idx);
    updateEstimate();
  }

  function updateEstimate() {
    if (!routeSelect || !summaryEl || !priceEl) return;
    const val = routeSelect.value;
    const mult = multipliers[selectedVehicle] || 1.0;

    if (val === 'custom') {
      const p = (pickupEl && pickupEl.value.trim()) || 'Your Pickup';
      const d = (dropoffEl && dropoffEl.value.trim()) || 'Your Destination';
      if (routeLineEl) routeLineEl.textContent = \`\${p} → \${d}\`;
      summaryEl.textContent = 'Exact mileage calculated on map • £2.50/mi out of area';
      priceEl.textContent = 'Live Map';
      updateVehicleButtonPrices(null);
      return;
    }

    const r = routes[Number(val)];
    if (!r) return;
    const est = getRouteFare(r, selectedVehicle);
    if (routeLineEl) routeLineEl.textContent = \`\${r.from} → \${r.to}\`;
    summaryEl.textContent = \`\${r.miles} miles • \${r.duration} • Fixed Price\`;
    priceEl.textContent = formatGbp(est);
    updateVehicleButtonPrices(r);
  }

  quickChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectRouteIndex(chip.getAttribute('data-route-index'));
    });
  });

  vehPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      setVehicle(btn.getAttribute('data-vehicle') || 'sedan');
    });
  });

  classToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      serviceClass = btn.getAttribute('data-service-class') === 'executive' ? 'executive' : 'standard';
      classToggleBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateEstimate();
    });
  });

  if (routeSelect) {
    routeSelect.addEventListener('change', () => {
      const val = routeSelect.value;
      if (val !== 'custom') {
        selectRouteIndex(val);
      } else {
        highlightQuickChip(-1);
        updateEstimate();
      }
    });
  }

  [pickupEl, dropoffEl].forEach((input) => {
    if (!input) return;
    input.addEventListener('input', () => {
      const pVal = pickupEl ? pickupEl.value.trim() : '';
      const dVal = dropoffEl ? dropoffEl.value.trim() : '';
      const currentIdx = routeSelect ? routeSelect.value : 'custom';
      const preset = currentIdx !== 'custom' ? routes[Number(currentIdx)] : null;
      if (preset && (pVal !== preset.from || dVal !== preset.to)) {
        if (routeSelect) routeSelect.value = 'custom';
        highlightQuickChip(-1);
        updateEstimate();
      } else if (routeLineEl) {
        routeLineEl.textContent = \`\${pVal || 'Pickup'} → \${dVal || 'Destination'}\`;
      }
    });
  });

  if (passengersEl) {
    passengersEl.addEventListener('change', () => {
      if (passengersEl.value.includes('5-8')) {
        setVehicle('mpv');
      }
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const base = (data.mainPrimaryUrl || 'https://www.josruralcars.co.uk').replace(/\\/+$/, '');
      const params = new URLSearchParams();
      if (pickupEl && pickupEl.value.trim()) params.set('pickup', pickupEl.value.trim());
      if (dropoffEl && dropoffEl.value.trim()) params.set('dropoff', dropoffEl.value.trim());
      if (passengersEl && passengersEl.value) params.set('passengers', passengersEl.value);
      if (selectedVehicle) {
        const outboundVehicle = serviceClass === 'executive' ? (EXEC_VEHICLE_IDS[selectedVehicle] || selectedVehicle) : selectedVehicle;
        params.set('vehicle', outboundVehicle);
      }
      if (data.slug) params.set('utm_source', data.slug);
      params.set('utm_medium', 'town-website');
      const targetUrl = \`\${base}/?\${params.toString()}#select-vehicle\`;
      const opened = window.open(targetUrl, '_blank', 'noopener,noreferrer');
      if (!opened) {
        window.location.href = targetUrl;
      }
    });
  }

  // Local vs Airport Route Filter Tabs
  const filterTabs = document.querySelectorAll('.filter-tab');
  const routeRows = document.querySelectorAll('#faresTable tbody tr');
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter') || 'all';
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      routeRows.forEach((row) => {
        const type = row.getAttribute('data-route-type');
        const show = filter === 'all' || type === filter;
        row.classList.toggle('is-hidden', !show);
      });
    });
  });

  // FAQ Accordion
  document.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((el) => {
        el.classList.remove('open');
        const t = el.querySelector('.faq-trigger');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Mobile Menu Drawer
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  selectRouteIndex(0);

  // Google-Safe Main Website Hub Banner (user-controlled, no forced auto-redirect)
  const mainHubBanner = document.getElementById('mainSiteRedirectBanner');
  const dismissBannerBtn = document.getElementById('redirectStayBtn');
  if (mainHubBanner && dismissBannerBtn) {
    dismissBannerBtn.addEventListener('click', () => {
      mainHubBanner.hidden = true;
    });
  }
})();
`;
}

export function renderRobotsTxt(domainUrl) {
  const origin = normalizeOrigin(domainUrl);
  return `User-agent: *
Allow: /
Allow: /favicon.ico
Allow: /assets/

Sitemap: ${origin}/sitemap.xml
`;
}

export function renderSitemapXml(site, domainUrl) {
  const origin = normalizeOrigin(domainUrl);
  const today = new Date().toISOString().split('T')[0];
  const heroPath = site.heroImage.replace(/^\.\//, '');
  const images = [
    { loc: `${origin}/${heroPath}`, title: site.heroImageAlt || `${site.brandTitle} Local Taxi & Airport Transfers` },
    { loc: `${origin}/assets/images/logo.png`, title: `${site.brandTitle} Official Logo` },
    ...FLEET_TIERS.map(car => ({
      loc: `${origin}/${car.image.replace(/^\.\//, '')}`,
      title: `${car.name} (${car.model}) — ${site.townName}`
    }))
  ];

  const imagesXml = images
    .map(
      img => `    <image:image>
      <image:loc>${escapeHtml(img.loc)}</image:loc>
      <image:title>${escapeHtml(img.title)}</image:title>
    </image:image>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${escapeHtml(origin)}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
${imagesXml}
  </url>
</urlset>
`;
}

const TOWN_CANONICAL_PATH_MAP = {
  '01-sandy': '/taxi-sandy/',
  '02-biggleswade': '/taxi-biggleswade/',
  '03-shefford': '/taxi-shefford/',
  '04-henlow': '/taxi-henlow/',
  '05-chicksands': '/taxi-chicksands/',
  '06-arlesey': '/taxi-arlesey/',
  '07-upper-caldecote': '/taxi-upper-caldecote/'
};

export function renderVercelJson(domainUrl, siteFolder = '') {
  const targetPath = TOWN_CANONICAL_PATH_MAP[siteFolder] || '/';
  const destinationUrl = `https://www.josruralcars.co.uk${targetPath}`;
  const redirects = [
    {
      source: '/(.*)',
      destination: destinationUrl,
      permanent: true
    }
  ];

  return JSON.stringify(
    {
      cleanUrls: true,
      redirects,
      headers: [
        {
          source: '/(.*)',
          headers: [
            { key: 'X-Frame-Options', value: 'DENY' },
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }
          ]
        },
        {
          source: '/sitemap.xml',
          headers: [
            { key: 'Content-Type', value: 'application/xml; charset=utf-8' },
            { key: 'Cache-Control', value: 'public, max-age=3600' }
          ]
        },
        {
          source: '/robots.txt',
          headers: [
            { key: 'Content-Type', value: 'text/plain; charset=utf-8' },
            { key: 'Cache-Control', value: 'public, max-age=3600' }
          ]
        },
        {
          source: '/(favicon\\.ico|favicon-.*\\.png|apple-touch-icon\\.png|site\\.webmanifest)',
          headers: [
            { key: 'Cache-Control', value: 'public, max-age=604800' }
          ]
        },
        {
          source: '/assets/(.*)',
          headers: [
            { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }
          ]
        }
      ]
    },
    null,
    2
  ) + '\n';
}

export function renderSiteConfigJson(site, domainUrl, domainsConfig) {
  return JSON.stringify(
    {
      folder: site.folder,
      slug: site.slug,
      name: site.brandTitle,
      town: site.townName,
      environment: site.environment.settingLabel,
      domain: normalizeOrigin(domainUrl),
      mainPrimaryUrl: normalizeOrigin(domainsConfig.mainPrimaryUrl || BRAND_CONTACT.mainPrimaryUrl),
      mainSecondaryUrl: normalizeOrigin(domainsConfig.mainSecondaryUrl || BRAND_CONTACT.mainSecondaryUrl),
      landlines: [BRAND_CONTACT.landline1Display, BRAND_CONTACT.landline2Display]
    },
    null,
    2
  ) + '\n';
}
