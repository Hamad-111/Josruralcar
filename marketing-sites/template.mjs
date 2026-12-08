/**
 * Renders complete, self-contained HTML, CSS, JS, robots.txt, sitemap.xml,
 * vercel.json, and site-config.json for each of the 7 standalone UK SEO microsites.
 */

import { BRAND_CONTACT, FLEET_TIERS } from './sites-data.mjs';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeOrigin(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

export function buildBookingDeepLink(mainPrimaryUrl, { pickup, dropoff, passengers = '2 Passengers', sourceSlug }) {
  const base = normalizeOrigin(mainPrimaryUrl);
  const params = new URLSearchParams();
  if (pickup) params.set('pickup', pickup);
  if (dropoff) params.set('dropoff', dropoff);
  if (passengers) params.set('passengers', passengers);
  if (sourceSlug) params.set('utm_source', sourceSlug);
  params.set('utm_medium', 'uk-regional-site');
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
        '@type': 'TaxiService',
        '@id': `${origin}/#service`,
        name: `${site.brandTitle} — ${BRAND_CONTACT.parentName}`,
        url: `${origin}/`,
        logo: `${origin}/assets/images/logo.png`,
        image: `${origin}/${site.heroImage.replace(/^\.\//, '')}`,
        description: site.metaDescription,
        telephone: '+44 1767 601-601',
        email: BRAND_CONTACT.email,
        priceRange: '££',
        currenciesAccepted: 'GBP',
        paymentAccepted: 'Cash, Credit Card, Debit Card, Apple Pay, Stripe',
        openingHoursSpecification: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '00:00',
          closes: '23:59'
        },
        areaServed: [
          ...site.areas.map(a => ({
            '@type': 'City',
            name: a.name,
            postalCode: a.postcode,
            addressCountry: 'GB'
          })),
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
          sameAs: [`${mainPrimary}/`, `${mainSecondary}/`],
          telephone: ['+44 1767 601-601', '+44 1462 667-667'],
          email: BRAND_CONTACT.email,
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Biggleswade',
            addressRegion: 'Central Bedfordshire',
            postalCode: 'SG18',
            addressCountry: 'GB'
          }
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: `${site.shortLabel} Fixed-Price Transfers`,
          itemListElement: site.routes.map(r => ({
            '@type': 'Offer',
            priceCurrency: 'GBP',
            price: String(r.fare),
            itemOffered: {
              '@type': 'Service',
              name: `${r.from} to ${r.to} Private Transfer`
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
  const heroBookLink = buildBookingDeepLink(mainPrimary, {
    pickup: site.defaultPickup,
    dropoff: site.defaultDropoff,
    passengers: '2 Passengers',
    sourceSlug: site.slug
  });

  const routeOptionsHtml = site.routes
    .map(
      (r, i) =>
        `<option value="${i}">${escapeHtml(r.from)} → ${escapeHtml(r.to)} (${r.miles} mi • From £${r.fare})</option>`
    )
    .join('\n                ');

  const metricsHtml = site.heroMetrics
    .map(
      m => `
        <div class="metric-card">
          <div class="metric-val">${escapeHtml(m.value)}</div>
          <div class="metric-lbl">${escapeHtml(m.label)}</div>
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
      const execFare = Math.round(r.fare * 1.25);
      const mpvFare = Math.round(r.fare * 1.55);
      const deepLink = buildBookingDeepLink(mainPrimary, {
        pickup: r.from,
        dropoff: r.to,
        passengers: '2 Passengers',
        sourceSlug: site.slug
      });
      return `
        <tr>
          <td>
            <strong>${escapeHtml(r.from)}</strong>
            <span class="route-arrow" aria-hidden="true">→</span>
            <span>${escapeHtml(r.to)}</span>
          </td>
          <td>${r.miles} mi <small class="muted">(${escapeHtml(r.duration)})</small></td>
          <td class="fare-cell">£${r.fare}</td>
          <td class="fare-cell">£${execFare}</td>
          <td class="fare-cell">£${mpvFare}</td>
          <td>
            <a class="btn btn-sm btn-navy" href="${escapeHtml(deepLink)}" target="_blank" rel="noopener noreferrer">
              Book / Map →
            </a>
          </td>
        </tr>`;
    })
    .join('');

  const fleetHtml = FLEET_TIERS.map(car => {
    const sampleFare = Math.round(site.routes[0].fare * car.multiplier);
    const perksHtml = car.perks.map(p => `<li>✓ ${escapeHtml(p)}</li>`).join('');
    return `
        <article class="fleet-card">
          <div class="fleet-img-wrap">
            <img src="${car.image}" loading="lazy" alt="${escapeHtml(car.name)} (${escapeHtml(car.model)}) available for ${escapeHtml(site.shortLabel)} transfers" />
            <span class="fleet-badge">From £${sampleFare}</span>
          </div>
          <div class="fleet-body">
            <h3>${escapeHtml(car.name)}</h3>
            <p class="fleet-model">${escapeHtml(car.model)}</p>
            <div class="fleet-specs">
              <span>👤 ${escapeHtml(car.passengers)}</span>
              <span>🧳 ${escapeHtml(car.luggage)}</span>
            </div>
            <ul class="fleet-perks">${perksHtml}</ul>
            <a class="btn btn-outline btn-block" href="${escapeHtml(heroBookLink)}" target="_blank" rel="noopener noreferrer">
              Select ${escapeHtml(car.name)}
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
            Calculate Route &amp; Fare →
          </a>
        </article>`
    )
    .join('');

  const testimonialsHtml = site.testimonials
    .map(
      t => `
        <article class="review-card">
          <div class="stars" aria-label="5 out of 5 stars">★★★★★</div>
          <p class="review-quote">"${escapeHtml(t.quote)}"</p>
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
        ? `<li><span class="network-current">${escapeHtml(other.shortLabel)} (Current Hub)</span></li>`
        : `<li><a href="${escapeHtml(otherUrl)}/" target="_blank" rel="noopener noreferrer">${escapeHtml(other.shortLabel)}</a></li>`;
    })
    .join('\n            ');

  const jsonLd = renderJsonLd(site, origin, domainsConfig);

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(site.pageTitle)}</title>
  <meta name="description" content="${escapeHtml(site.metaDescription)}" />
  <meta name="keywords" content="${escapeHtml(site.keywords)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
  <meta name="author" content="${escapeHtml(BRAND_CONTACT.parentName)}" />

  <link rel="canonical" href="${escapeHtml(origin)}/" />
  <link rel="alternate" hreflang="en-gb" href="${escapeHtml(origin)}/" />
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(origin)}/" />

  <!-- Open Graph / Social -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${escapeHtml(origin)}/" />
  <meta property="og:title" content="${escapeHtml(site.pageTitle)}" />
  <meta property="og:description" content="${escapeHtml(site.metaDescription)}" />
  <meta property="og:image" content="${escapeHtml(origin)}/${site.heroImage.replace(/^\.\//, '')}" />
  <meta property="og:site_name" content="${escapeHtml(site.brandTitle)} — ${escapeHtml(BRAND_CONTACT.parentName)}" />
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
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Outfit:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="preload" as="image" href="${site.heroImage}" />
  <link rel="icon" type="image/png" href="./assets/images/logo.png" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <!-- Official Network Top Strip -->
  <div class="top-strip">
    <div class="container top-strip-inner">
      <span>Official UK Corridor Hub powered by <a href="${escapeHtml(mainPrimary)}/" target="_blank" rel="noopener noreferrer"><strong>josruralcars.co.uk</strong></a> &amp; <a href="${escapeHtml(mainSecondary)}/" target="_blank" rel="noopener noreferrer"><strong>josruralcars.com</strong></a></span>
      <div class="top-strip-contacts">
        <a href="${BRAND_CONTACT.landline1Href}">📞 ${BRAND_CONTACT.landline1Display}</a>
        <a href="${BRAND_CONTACT.landline2Href}">📞 ${BRAND_CONTACT.landline2Display}</a>
        <a href="${BRAND_CONTACT.whatsappHref}" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
      </div>
    </div>
  </div>

  <!-- Header -->
  <header class="site-header">
    <div class="container header-inner">
      <a href="#top" class="brand">
        <img src="./assets/images/logo.png" alt="${escapeHtml(BRAND_CONTACT.parentName)} Official Crest" class="brand-logo" />
        <div>
          <span class="brand-title">${escapeHtml(site.brandTitle.toUpperCase())}</span>
          <span class="brand-sub">${escapeHtml(site.brandSub)}</span>
        </div>
      </a>

      <nav class="main-nav" aria-label="Regional Navigation">
        <a href="#corridor-guide">Corridor Guide</a>
        <a href="#fixed-fares">Fixed Fares</a>
        <a href="#fleet">Fleet</a>
        <a href="#areas">Areas Covered</a>
        <a href="#faq">FAQs</a>
      </nav>

      <div class="header-cta">
        <div class="header-phones">
          <a href="${BRAND_CONTACT.landline1Href}" title="${escapeHtml(BRAND_CONTACT.landline1Label)}">📞 ${BRAND_CONTACT.landline1Display}</a>
          <a href="${BRAND_CONTACT.landline2Href}" title="${escapeHtml(BRAND_CONTACT.landline2Label)}">📞 ${BRAND_CONTACT.landline2Display}</a>
        </div>
        <a href="${escapeHtml(heroBookLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-gold">Book Online</a>
      </div>

      <button type="button" class="mobile-toggle" id="mobileToggle" aria-label="Toggle Menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>

    <div class="mobile-drawer" id="mobileDrawer">
      <a href="#corridor-guide">Corridor Guide</a>
      <a href="#fixed-fares">Fixed Fares</a>
      <a href="#fleet">Executive Fleet</a>
      <a href="#areas">Areas Covered</a>
      <a href="#faq">FAQs</a>
      <a href="${BRAND_CONTACT.landline1Href}">📞 Landline 1: ${BRAND_CONTACT.landline1Display}</a>
      <a href="${BRAND_CONTACT.landline2Href}">📞 Landline 2: ${BRAND_CONTACT.landline2Display}</a>
      <a href="${escapeHtml(heroBookLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-block">Book Online at josruralcars.co.uk</a>
    </div>
  </header>

  <main id="top">
    <!-- Hero Section -->
    <section class="hero" style="background-image: linear-gradient(110deg, rgba(8, 17, 36, 0.94) 0%, rgba(15, 33, 66, 0.84) 55%, rgba(15, 33, 66, 0.62) 100%), url('${site.heroImage}');">
      <div class="container hero-grid">
        <div class="hero-copy">
          <span class="hero-pill">
            <span class="pulse-dot" aria-hidden="true"></span>
            ${escapeHtml(site.heroBadge)}
          </span>
          <h1>${escapeHtml(site.heroHeading)}</h1>
          <p class="hero-lead">${escapeHtml(site.heroSubtitle)}</p>

          <div class="hero-actions">
            <a href="${escapeHtml(heroBookLink)}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-lg">
              Calculate Route &amp; Book Online →
            </a>
            <a href="${BRAND_CONTACT.landline1Href}" class="btn btn-glass btn-lg">
              📞 Call ${BRAND_CONTACT.landline1Display}
            </a>
          </div>

          <div class="hero-metrics">
            ${metricsHtml}
          </div>
        </div>

        <!-- Instant Corridor Quote & Booking Handoff Widget -->
        <aside class="quote-card" aria-label="Instant Route &amp; Fare Estimator">
          <div class="quote-header">
            <h2>Instant ${escapeHtml(site.shortLabel)} Quote</h2>
            <p>Estimate your fixed fare, then inspect the live map &amp; book on <strong>josruralcars.co.uk</strong></p>
          </div>

          <form id="corridorQuoteForm" class="quote-form">
            <div class="field">
              <label for="quickRouteSelect">Popular ${escapeHtml(site.shortLabel)} Route</label>
              <select id="quickRouteSelect">
                ${routeOptionsHtml}
                <option value="custom">Custom Pickup &amp; Drop-off (£2.50/mi UK-wide)</option>
              </select>
            </div>

            <div class="field">
              <label for="quotePickup">Pickup Location / Postcode</label>
              <input type="text" id="quotePickup" value="${escapeHtml(site.defaultPickup)}" required />
            </div>

            <div class="field">
              <label for="quoteDropoff">Drop-off Destination / Terminal</label>
              <input type="text" id="quoteDropoff" value="${escapeHtml(site.defaultDropoff)}" required />
            </div>

            <div class="field-row">
              <div class="field">
                <label for="quotePassengers">Passengers</label>
                <select id="quotePassengers">
                  <option value="1 Passenger">1 Passenger</option>
                  <option value="2 Passengers" selected>2 Passengers</option>
                  <option value="3 Passengers">3 Passengers</option>
                  <option value="4 Passengers">4 Passengers</option>
                  <option value="5-8 Passengers">5–8 Passengers (MPV)</option>
                </select>
              </div>
              <div class="field">
                <label for="quoteVehicle">Vehicle Class</label>
                <select id="quoteVehicle">
                  <option value="sedan" selected>Executive Saloon</option>
                  <option value="estate">Executive Estate</option>
                  <option value="executive">First-Class Executive</option>
                  <option value="mpv">8-Seater Luxury MPV</option>
                </select>
              </div>
            </div>

            <div class="fare-preview-box" id="farePreviewBox">
              <div>
                <span class="fp-label" id="fpRouteSummary">${escapeHtml(site.routes[0].miles)} miles • ${escapeHtml(site.routes[0].duration)}</span>
                <strong class="fp-note">Fixed fare incl. flight tracking &amp; wait time</strong>
              </div>
              <div class="fp-price" id="fpEstimatedPrice">£${site.routes[0].fare}</div>
            </div>

            <button type="submit" class="btn btn-navy btn-block btn-lg">
              Open Live Route Map &amp; Confirm Booking →
            </button>

            <div class="quote-call-row">
              <a href="${BRAND_CONTACT.landline1Href}">📞 ${BRAND_CONTACT.landline1Display}</a>
              <a href="${BRAND_CONTACT.landline2Href}">📞 ${BRAND_CONTACT.landline2Display}</a>
              <a href="${BRAND_CONTACT.whatsappHref}" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
            </div>
          </form>
        </aside>
      </div>
    </section>

    <!-- Corridor Guide Section -->
    <section class="section" id="corridor-guide">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">LOCAL UK INTELLIGENCE &amp; RELIABILITY</span>
          <h2>${escapeHtml(site.corridorIntroTitle)}</h2>
          <p>${escapeHtml(site.corridorIntroText)}</p>
        </div>
        <div class="highlights-grid">
          ${highlightsHtml}
        </div>
      </div>
    </section>

    <!-- Fixed Fares Table -->
    <section class="section section-alt" id="fixed-fares">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">TRANSPARENT UK PRICING • £2.50 / MILE OUT OF AREA</span>
          <h2>${escapeHtml(site.routesTitle)}</h2>
          <p>${escapeHtml(site.routesSubtitle)}</p>
        </div>

        <div class="table-wrap">
          <table class="fares-table">
            <thead>
              <tr>
                <th>Transfer Corridor</th>
                <th>Distance &amp; Time</th>
                <th>Saloon</th>
                <th>Executive</th>
                <th>8-Seat MPV</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${routesRowsHtml}
            </tbody>
          </table>
        </div>

        <div class="table-footnote">
          Need another UK postcode? Our <a href="${escapeHtml(mainPrimary)}/" target="_blank" rel="noopener noreferrer">live map mileage calculator on josruralcars.co.uk</a> shows exact start-to-end mileage at £2.50/mile before you start your ride.
        </div>
      </div>
    </section>

    <!-- Fleet Showcase -->
    <section class="section" id="fleet">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">LICENSED &amp; VETTED EXECUTIVE VEHICLES</span>
          <h2>Choose Your ${escapeHtml(site.shortLabel)} Chauffeur Vehicle</h2>
          <p>Every vehicle is licensed, impeccably valeted, air-conditioned, and driven by a DBS-checked local UK professional.</p>
        </div>
        <div class="fleet-grid">
          ${fleetHtml}
        </div>
      </div>
    </section>

    <!-- Areas Covered -->
    <section class="section section-alt" id="areas">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">POSTCODES, STATIONS &amp; TOWNS SERVED</span>
          <h2>${escapeHtml(site.areasTitle)}</h2>
          <p>${escapeHtml(site.areasSubtitle)}</p>
        </div>
        <div class="areas-grid">
          ${areasHtml}
        </div>
      </div>
    </section>

    <!-- Passenger Reviews -->
    <section class="section">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">VERIFIED UK PASSENGER FEEDBACK</span>
          <h2>Trusted on the ${escapeHtml(site.shortLabel)} Corridor</h2>
          <p>Over 5,000 fixed-price airport and executive transfers completed across England with a 99% on-time record.</p>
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
          <span class="eyebrow eyebrow-gold">OFFICIAL JO'S RURAL CARS UK NETWORK</span>
          <h2>Book Direct Through Our Two Main Booking Websites</h2>
          <p>
            This ${escapeHtml(site.shortLabel)} corridor hub is operated by <strong>${escapeHtml(BRAND_CONTACT.parentName)}</strong>.
            For instant start-to-end map route calculation, Stripe secure online checkout, live driver tracking, and your booking dashboard, visit our main websites or call our 24/7 UK customer landlines.
          </p>
          <div class="authority-links">
            <a href="${escapeHtml(mainPrimary)}/" target="_blank" rel="noopener noreferrer" class="btn btn-gold">
              🌐 Visit josruralcars.co.uk (UK Primary)
            </a>
            <a href="${escapeHtml(mainSecondary)}/" target="_blank" rel="noopener noreferrer" class="btn btn-glass">
              🌍 Visit josruralcars.com (Global Portal)
            </a>
          </div>
        </div>
        <div class="authority-phones-card">
          <h3>24/7 UK Landline Dispatch</h3>
          <a href="${BRAND_CONTACT.landline1Href}" class="big-phone">📞 ${BRAND_CONTACT.landline1Display}</a>
          <span class="big-phone-sub">${escapeHtml(BRAND_CONTACT.landline1Label)}</span>
          <a href="${BRAND_CONTACT.landline2Href}" class="big-phone">📞 ${BRAND_CONTACT.landline2Display}</a>
          <span class="big-phone-sub">${escapeHtml(BRAND_CONTACT.landline2Label)}</span>
          <a href="${BRAND_CONTACT.whatsappHref}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-block">
            💬 WhatsApp: ${BRAND_CONTACT.whatsappDisplay}
          </a>
        </div>
      </div>
    </section>

    <!-- FAQ Section -->
    <section class="section section-alt" id="faq">
      <div class="container narrow">
        <div class="section-head">
          <span class="eyebrow">${escapeHtml(site.shortLabel.toUpperCase())} TRAVEL QUESTIONS</span>
          <h2>Frequently Asked Questions</h2>
          <p>Answers tailored specifically to ${escapeHtml(site.shortLabel)} bookings, pickup logistics, and fixed fares.</p>
        </div>
        <div class="faq-list">
          ${faqsHtml}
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
          <li><a href="${escapeHtml(mainPrimary)}/#airports" target="_blank" rel="noopener noreferrer">All UK Airport Guides</a></li>
          <li><a href="${escapeHtml(mainPrimary)}/#central-beds-corridors" target="_blank" rel="noopener noreferrer">Central Bedfordshire Local Taxis</a></li>
        </ul>
      </div>

      <div>
        <h4>7 Local Town Websites</h4>
        <ul>
            ${networkLinksHtml}
        </ul>
      </div>

      <div>
        <h4>24/7 Dispatch Contact</h4>
        <ul>
          <li><a href="${BRAND_CONTACT.landline1Href}">📞 ${BRAND_CONTACT.landline1Display}</a></li>
          <li><a href="${BRAND_CONTACT.landline2Href}">📞 ${BRAND_CONTACT.landline2Display}</a></li>
          <li><a href="${BRAND_CONTACT.whatsappHref}" target="_blank" rel="noopener noreferrer">💬 ${BRAND_CONTACT.whatsappDisplay}</a></li>
          <li><a href="mailto:${BRAND_CONTACT.email}">✉️ ${BRAND_CONTACT.email}</a></li>
        </ul>
      </div>
    </div>

    <div class="container footer-bottom">
      <span>© 2026 ${escapeHtml(BRAND_CONTACT.parentName)}. Licensed UK Private Hire &amp; Airport Transfers.</span>
      <span>£2.50/mile Out-of-Area • £15 Local Minimum • 24/7 UK Dispatch</span>
    </div>
  </footer>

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
  const { navy, navyLight, accent, accentSoft, badgeBg, highlight } = site.theme;
  return `/* ${site.brandTitle} — Standalone Marketing & SEO Stylesheet */
:root {
  --navy: ${navy};
  --navy-light: ${navyLight};
  --accent: ${accent};
  --accent-soft: ${accentSoft};
  --badge-bg: ${badgeBg};
  --highlight: ${highlight};
  --bg: #ffffff;
  --bg-alt: #f5f7fb;
  --text: #0f172a;
  --muted: #475569;
  --border: #e2e8f0;
  --radius: 14px;
  --shadow: 0 12px 32px rgba(10, 22, 44, 0.10);
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--text);
  background: var(--bg);
  line-height: 1.6;
}
img { max-width: 100%; display: block; }
a { color: inherit; }

.container { width: min(1200px, 92%); margin: 0 auto; }
.container.narrow { width: min(860px, 92%); }

/* Top Authority Strip */
.top-strip {
  background: #060d1c;
  color: #cbd5e1;
  font-size: 0.82rem;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.top-strip-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  flex-wrap: wrap;
}
.top-strip a { color: var(--accent-soft); text-decoration: none; }
.top-strip a:hover { text-decoration: underline; }
.top-strip-contacts { display: flex; gap: 16px; flex-wrap: wrap; font-weight: 600; }

/* Header */
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
}
.brand-logo { width: 44px; height: 44px; border-radius: 10px; object-fit: contain; }
.brand-title {
  display: block;
  font-family: 'Cinzel', serif;
  font-weight: 700;
  font-size: 1.02rem;
  color: var(--navy);
  letter-spacing: 0.02em;
}
.brand-sub {
  display: block;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--muted);
}
.main-nav { display: flex; gap: 20px; }
.main-nav a {
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text);
}
.main-nav a:hover { color: var(--highlight); }

.header-cta { display: flex; align-items: center; gap: 14px; }
.header-phones {
  display: flex;
  flex-direction: column;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.25;
}
.header-phones a { text-decoration: none; color: var(--navy); }
.header-phones a:hover { color: var(--highlight); }

.mobile-toggle {
  display: none;
  background: none;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px;
  cursor: pointer;
}
.mobile-toggle span {
  display: block;
  width: 22px;
  height: 2px;
  background: var(--navy);
  margin: 4px 0;
}
.mobile-drawer {
  display: none;
  flex-direction: column;
  gap: 10px;
  padding: 16px 4%;
  background: #fff;
  border-top: 1px solid var(--border);
}
.mobile-drawer.open { display: flex; }
.mobile-drawer a { text-decoration: none; font-weight: 600; padding: 6px 0; }

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 10px;
  font-family: 'Outfit', sans-serif;
  font-weight: 700;
  font-size: 0.92rem;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: transform 0.16s ease, box-shadow 0.16s ease, opacity 0.16s ease;
}
.btn:hover { transform: translateY(-1px); }
.btn-lg { padding: 13px 22px; font-size: 0.98rem; }
.btn-sm { padding: 7px 12px; font-size: 0.82rem; }
.btn-block { width: 100%; }
.btn-gold { background: var(--accent); color: #0a1426; box-shadow: 0 6px 18px rgba(212, 164, 55, 0.30); }
.btn-navy { background: var(--navy); color: #fff; }
.btn-outline { background: transparent; color: var(--navy); border: 1.5px solid var(--navy); }
.btn-outline:hover { background: var(--navy); color: #fff; }
.btn-glass { background: rgba(255,255,255,0.14); color: #fff; border: 1px solid rgba(255,255,255,0.3); }
.btn-whatsapp { background: #16a34a; color: #fff; margin-top: 12px; }

/* Hero */
.hero {
  background-size: cover;
  background-position: center;
  color: #fff;
  padding: 58px 0 68px;
}
.hero-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 36px;
  align-items: center;
}
.hero-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--badge-bg);
  border: 1px solid rgba(255,255,255,0.22);
  color: var(--accent-soft);
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  margin-bottom: 16px;
}
.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.25);
}
.hero h1 {
  font-family: 'Outfit', sans-serif;
  font-size: clamp(2rem, 3.6vw, 3.05rem);
  line-height: 1.12;
  margin: 0 0 16px;
}
.hero-lead {
  font-size: 1.04rem;
  color: #e2e8f0;
  margin: 0 0 24px;
  max-width: 60ch;
}
.hero-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 28px; }
.hero-metrics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
.metric-card {
  background: rgba(255,255,255,0.09);
  border: 1px solid rgba(255,255,255,0.16);
  border-radius: 10px;
  padding: 12px 10px;
  text-align: center;
}
.metric-val { font-family: 'Outfit', sans-serif; font-size: 1.25rem; font-weight: 800; color: var(--accent-soft); }
.metric-lbl { font-size: 0.74rem; color: #cbd5e1; }

/* Quote Card */
.quote-card {
  background: #fff;
  color: var(--text);
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 24px 50px rgba(4, 10, 24, 0.35);
}
.quote-header h2 { margin: 0 0 4px; font-family: 'Outfit', sans-serif; font-size: 1.35rem; color: var(--navy); }
.quote-header p { margin: 0 0 16px; font-size: 0.84rem; color: var(--muted); }
.quote-form { display: flex; flex-direction: column; gap: 12px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.field label { font-size: 0.78rem; font-weight: 700; color: var(--navy); }
.field input, .field select {
  padding: 10px 12px;
  border: 1.5px solid var(--border);
  border-radius: 9px;
  font-family: inherit;
  font-size: 0.9rem;
}
.field input:focus, .field select:focus { outline: none; border-color: var(--highlight); }
.field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

.fare-preview-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--bg-alt);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px 14px;
}
.fp-label { display: block; font-size: 0.78rem; font-weight: 700; color: var(--highlight); }
.fp-note { font-size: 0.75rem; color: var(--muted); font-weight: 500; }
.fp-price { font-family: 'Outfit', sans-serif; font-size: 1.65rem; font-weight: 800; color: var(--navy); }

.quote-call-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--border);
  font-size: 0.8rem;
  font-weight: 700;
  flex-wrap: wrap;
}
.quote-call-row a { text-decoration: none; color: var(--navy); }
.quote-call-row a:hover { color: var(--highlight); }

/* Sections */
.section { padding: 68px 0; }
.section-alt { background: var(--bg-alt); }
.section-head { text-align: center; max-width: 740px; margin: 0 auto 40px; }
.eyebrow {
  display: inline-block;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: var(--highlight);
  margin-bottom: 8px;
}
.eyebrow-gold { color: var(--accent-soft); }
.section-head h2 {
  font-family: 'Outfit', sans-serif;
  font-size: clamp(1.6rem, 2.8vw, 2.2rem);
  margin: 0 0 10px;
  color: var(--navy);
}
.section-head p { margin: 0; color: var(--muted); }

/* Highlights */
.highlights-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}
.highlight-card {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 22px;
  box-shadow: var(--shadow);
}
.highlight-icon { font-size: 1.8rem; margin-bottom: 10px; }
.highlight-card h3 { margin: 0 0 8px; font-family: 'Outfit', sans-serif; font-size: 1.06rem; color: var(--navy); }
.highlight-card p { margin: 0; font-size: 0.9rem; color: var(--muted); }

/* Routes Table */
.table-wrap {
  overflow-x: auto;
  background: #fff;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  box-shadow: var(--shadow);
}
.fares-table { width: 100%; border-collapse: collapse; min-width: 720px; }
.fares-table th, .fares-table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid var(--border);
  font-size: 0.9rem;
}
.fares-table th {
  background: var(--navy);
  color: #fff;
  font-family: 'Outfit', sans-serif;
  font-size: 0.84rem;
  letter-spacing: 0.04em;
}
.fares-table tr:last-child td { border-bottom: none; }
.route-arrow { color: var(--accent); font-weight: 800; margin: 0 6px; }
.fare-cell { font-family: 'Outfit', sans-serif; font-weight: 800; color: var(--navy); }
.muted { color: var(--muted); }
.table-footnote { text-align: center; margin-top: 18px; font-size: 0.9rem; color: var(--muted); }
.table-footnote a { color: var(--highlight); font-weight: 700; }

/* Fleet */
.fleet-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
.fleet-card {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow);
}
.fleet-img-wrap { position: relative; height: 170px; overflow: hidden; background: var(--navy); }
.fleet-img-wrap img { width: 100%; height: 100%; object-fit: cover; }
.fleet-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: var(--navy);
  color: var(--accent-soft);
  padding: 4px 10px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 0.78rem;
}
.fleet-body { padding: 18px; display: flex; flex-direction: column; flex: 1; }
.fleet-body h3 { margin: 0 0 2px; font-family: 'Outfit', sans-serif; color: var(--navy); }
.fleet-model { margin: 0 0 10px; font-size: 0.82rem; color: var(--muted); }
.fleet-specs { display: flex; flex-direction: column; gap: 4px; font-size: 0.82rem; font-weight: 600; margin-bottom: 10px; }
.fleet-perks { list-style: none; padding: 0; margin: 0 0 16px; font-size: 0.8rem; color: var(--muted); flex: 1; }
.fleet-perks li { margin-bottom: 4px; }

/* Areas */
.areas-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.area-card {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.area-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
.area-card h3 { margin: 0; font-family: 'Outfit', sans-serif; font-size: 1rem; color: var(--navy); }
.postcode-pill {
  background: var(--bg-alt);
  border: 1px solid var(--border);
  color: var(--navy);
  font-size: 0.72rem;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
}
.area-card p { margin: 0; font-size: 0.85rem; color: var(--muted); flex: 1; }
.area-link { font-size: 0.84rem; font-weight: 700; color: var(--highlight); text-decoration: none; }
.area-link:hover { text-decoration: underline; }

/* Reviews */
.reviews-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.review-card {
  background: var(--bg-alt);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.stars { color: var(--accent); letter-spacing: 2px; font-size: 1.05rem; }
.review-quote { margin: 0; font-size: 0.92rem; color: var(--text); flex: 1; }
.review-meta strong { display: block; color: var(--navy); font-size: 0.9rem; }
.review-meta span { font-size: 0.8rem; color: var(--muted); }

/* Dual-Domain Authority Band */
.authority-band {
  background: linear-gradient(125deg, var(--navy) 0%, var(--navy-light) 100%);
  color: #fff;
  padding: 60px 0;
}
.authority-inner {
  display: grid;
  grid-template-columns: 1.3fr 0.7fr;
  gap: 32px;
  align-items: center;
}
.authority-band h2 { font-family: 'Outfit', sans-serif; font-size: 1.9rem; margin: 4px 0 12px; }
.authority-band p { color: #cbd5e1; margin: 0 0 22px; }
.authority-links { display: flex; gap: 12px; flex-wrap: wrap; }
.authority-phones-card {
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.18);
  border-radius: 16px;
  padding: 24px;
}
.authority-phones-card h3 { margin: 0 0 12px; font-family: 'Outfit', sans-serif; color: var(--accent-soft); }
.big-phone {
  display: block;
  font-family: 'Outfit', sans-serif;
  font-size: 1.35rem;
  font-weight: 800;
  color: #fff;
  text-decoration: none;
  margin-top: 8px;
}
.big-phone-sub { display: block; font-size: 0.78rem; color: #cbd5e1; margin-bottom: 6px; }

/* FAQs */
.faq-list { display: flex; flex-direction: column; gap: 12px; }
.faq-item {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
}
.faq-trigger {
  width: 100%;
  background: none;
  border: none;
  padding: 18px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  text-align: left;
  font-family: 'Outfit', sans-serif;
  font-weight: 700;
  font-size: 1rem;
  color: var(--navy);
  cursor: pointer;
}
.faq-panel { display: none; padding: 0 20px 18px; color: var(--muted); font-size: 0.93rem; }
.faq-panel p { margin: 0; }
.faq-item.open .faq-panel { display: block; }
.faq-item.open .faq-chevron { transform: rotate(180deg); }

/* Footer */
.site-footer { background: #071022; color: #cbd5e1; padding: 54px 0 24px; }
.footer-grid { display: grid; grid-template-columns: 1.3fr 1fr 1.1fr 0.9fr; gap: 28px; padding-bottom: 36px; border-bottom: 1px solid rgba(255,255,255,0.1); }
.footer-brand { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.footer-brand img { width: 42px; height: 42px; border-radius: 8px; }
.footer-brand strong { display: block; color: #fff; font-family: 'Outfit', sans-serif; }
.footer-brand span { font-size: 0.78rem; color: var(--accent-soft); }
.footer-desc { font-size: 0.85rem; margin: 0; color: #94a3b8; }
.site-footer h4 { color: #fff; font-family: 'Outfit', sans-serif; margin: 0 0 12px; font-size: 0.95rem; }
.site-footer ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; font-size: 0.86rem; }
.site-footer a { color: #cbd5e1; text-decoration: none; }
.site-footer a:hover { color: var(--accent-soft); }
.network-current { color: var(--accent-soft); font-weight: 700; }
.footer-bottom {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 20px;
  font-size: 0.8rem;
  color: #94a3b8;
}

/* Responsive */
@media (max-width: 1024px) {
  .hero-grid, .authority-inner { grid-template-columns: 1fr; }
  .highlights-grid, .fleet-grid, .areas-grid { grid-template-columns: repeat(2, 1fr); }
  .reviews-grid { grid-template-columns: 1fr; }
  .footer-grid { grid-template-columns: repeat(2, 1fr); }
  .main-nav, .header-cta { display: none; }
  .mobile-toggle { display: block; }
}
@media (max-width: 640px) {
  .hero-metrics { grid-template-columns: repeat(2, 1fr); }
  .highlights-grid, .fleet-grid, .areas-grid, .footer-grid, .field-row { grid-template-columns: 1fr; }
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
  const vehicleEl = document.getElementById('quoteVehicle');
  const summaryEl = document.getElementById('fpRouteSummary');
  const priceEl = document.getElementById('fpEstimatedPrice');
  const form = document.getElementById('corridorQuoteForm');

  function updateEstimate() {
    if (!routeSelect || !vehicleEl || !summaryEl || !priceEl) return;
    const val = routeSelect.value;
    const mult = multipliers[vehicleEl.value] || 1.0;

    if (val === 'custom') {
      summaryEl.textContent = 'Live UK Route • £2.50 / mile out of area';
      priceEl.textContent = 'Live Map';
      return;
    }

    const r = routes[Number(val)];
    if (!r) return;
    const est = Math.round(r.fare * mult);
    summaryEl.textContent = \`\${r.miles} miles • \${r.duration}\`;
    priceEl.textContent = \`£\${est}\`;
  }

  if (routeSelect) {
    routeSelect.addEventListener('change', () => {
      const val = routeSelect.value;
      if (val !== 'custom') {
        const r = routes[Number(val)];
        if (r && pickupEl && dropoffEl) {
          pickupEl.value = r.from;
          dropoffEl.value = r.to;
        }
      }
      updateEstimate();
    });
  }

  if (vehicleEl) vehicleEl.addEventListener('change', updateEstimate);

  if (passengersEl && vehicleEl) {
    passengersEl.addEventListener('change', () => {
      if (passengersEl.value.includes('5-8')) {
        vehicleEl.value = 'mpv';
        updateEstimate();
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
      if (vehicleEl && vehicleEl.value) params.set('vehicle', vehicleEl.value);
      if (data.slug) params.set('utm_source', data.slug);
      params.set('utm_medium', 'uk-regional-site');
      const targetUrl = \`\${base}/?\${params.toString()}#select-vehicle\`;
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    });
  }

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

  updateEstimate();
})();
`;
}

export function renderRobotsTxt(domainUrl) {
  const origin = normalizeOrigin(domainUrl);
  return `User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`;
}

export function renderSitemapXml(site, domainUrl) {
  const origin = normalizeOrigin(domainUrl);
  const today = new Date().toISOString().split('T')[0];
  const sections = [
    { loc: `${origin}/`, priority: '1.00', freq: 'weekly' },
    { loc: `${origin}/#corridor-guide`, priority: '0.85', freq: 'monthly' },
    { loc: `${origin}/#fixed-fares`, priority: '0.90', freq: 'weekly' },
    { loc: `${origin}/#fleet`, priority: '0.80', freq: 'monthly' },
    { loc: `${origin}/#areas`, priority: '0.85', freq: 'monthly' },
    { loc: `${origin}/#faq`, priority: '0.80', freq: 'monthly' },
    ...site.areas.map(a => ({
      loc: `${origin}/#area-${a.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      priority: '0.75',
      freq: 'monthly'
    }))
  ];

  const urlsXml = sections
    .map(
      s => `  <url>
    <loc>${escapeHtml(s.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${s.freq}</changefreq>
    <priority>${s.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
}

export function renderVercelJson(domainUrl) {
  const origin = normalizeOrigin(domainUrl);
  let redirects = [];
  try {
    const parsed = new URL(origin);
    if (parsed.hostname.startsWith('www.')) {
      const apex = parsed.hostname.replace(/^www\./, '');
      redirects.push({
        source: '/(.*)',
        has: [{ type: 'host', value: apex }],
        destination: `${origin}/$1`,
        permanent: true
      });
    }
  } catch (_) {
    // Ignore non-URL placeholders
  }

  return JSON.stringify(
    {
      cleanUrls: true,
      ...(redirects.length ? { redirects } : {}),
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
      region: site.shortLabel,
      domain: normalizeOrigin(domainUrl),
      mainPrimaryUrl: normalizeOrigin(domainsConfig.mainPrimaryUrl || BRAND_CONTACT.mainPrimaryUrl),
      mainSecondaryUrl: normalizeOrigin(domainsConfig.mainSecondaryUrl || BRAND_CONTACT.mainSecondaryUrl),
      landlines: [BRAND_CONTACT.landline1Display, BRAND_CONTACT.landline2Display]
    },
    null,
    2
  ) + '\n';
}
