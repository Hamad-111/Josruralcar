/**
 * Hyper-local, 100% unique Central Bedfordshire content for Jo's Rural Cars'
 * 7 dedicated town domains:
 *   1. www.josruralcarssandy.com          (Sandy, SG19)
 *   2. www.josruralcarsbiggleswade.com    (Biggleswade, SG18)
 *   3. www.josruralcarsshefford.com       (Shefford, SG17)
 *   4. www.josruralcarshenlow.com         (Henlow & Henlow Camp, SG16)
 *   5. www.josruralcarschicksands.com     (Chicksands, SG17)
 *   6. www.josruralcarsarlesey.com        (Arlesey, SG15)
 *   7. www.josruralcarsuppercaldecote.com (Upper Caldecote, SG18)
 *
 * Connected to both main domains (josruralcars.co.uk & josruralcars.com)
 * and official customer landlines (01767 601-601 & 01462 667-667).
 */

export const BRAND_CONTACT = {
  parentName: "Jo's Rural Cars",
  mainPrimaryUrl: 'https://www.josruralcars.co.uk',
  mainSecondaryUrl: 'https://www.josruralcars.com',
  landline1Display: '01767 601-601',
  landline1Href: 'tel:+441767601601',
  landline1Label: 'Biggleswade, Sandy & Upper Caldecote Line',
  landline2Display: '01462 667-667',
  landline2Href: 'tel:+441462667667',
  landline2Label: 'Shefford, Henlow, Chicksands & Arlesey Line',
  whatsappDisplay: '+44 7426 885604',
  whatsappHref: 'https://wa.me/447426885604',
  email: 'bookings@josruralcars.co.uk',
  outOfAreaRatePerMile: 2.50,
  localMinimumFare: 15
};

export const FLEET_TIERS = [
  {
    id: 'sedan',
    name: 'Executive Saloon',
    model: 'Mercedes-Benz E-Class / BMW 5 Series',
    passengers: 'Up to 3 Passengers',
    luggage: '3 Medium Suitcases + 2 Cabin Bags',
    image: './assets/images/car_sedan.jpg',
    multiplier: 1.0,
    perks: ['Fixed door-to-door fare', 'Complimentary bottled water', 'Free 60-min airport wait']
  },
  {
    id: 'executive',
    name: 'First-Class Executive',
    model: 'Mercedes-Benz E-Class AMG / S-Class',
    passengers: 'Up to 3 Passengers',
    luggage: '3 Large Suitcases + 3 Cabin Bags',
    image: './assets/images/car_executive.jpg',
    multiplier: 1.25,
    perks: ['Formal executive chauffeur', 'Privacy glass & leather cabin', 'Real-time flight telemetry']
  },
  {
    id: 'estate',
    name: 'Executive Estate',
    model: 'Mercedes-Benz E-Class Estate / Volvo V90',
    passengers: 'Up to 4 Passengers',
    luggage: '4 Large Suitcases + Bikes / Golf / Prams',
    image: './assets/images/car_estate.jpg',
    multiplier: 1.15,
    perks: ['Extra-large luggage boot', 'Great for holidays & sports gear', 'No surge or hidden fees']
  },
  {
    id: 'mpv',
    name: 'Luxury 8-Seater MPV',
    model: 'Mercedes-Benz V-Class / Vito Tourer',
    passengers: 'Up to 8 Passengers',
    luggage: '8 Large Suitcases + Hand Luggage',
    image: './assets/images/car_mpv.jpg',
    multiplier: 1.55,
    perks: ['Spacious group seating', 'Child & booster seats on request', 'Ideal for family airport runs']
  }
];

export const SITES = [
  // =========================================================================
  // 1. SANDY — www.josruralcarssandy.com (SG19)
  // =========================================================================
  {
    folder: '01-sandy',
    slug: 'sandy-sg19',
    shortLabel: 'Sandy Taxi (SG19)',
    brandTitle: "Jo's Rural Cars Sandy",
    brandSub: 'SANDY SG19 • LOCAL TAXIS & AIRPORTS',
    pageTitle: "Sandy Taxi SG19 & Airport Transfers | Jo's Rural Cars",
    metaDescription: "24/7 licensed taxi in Sandy (SG19), Beeston, Blunham, Potton & Sandy Station. Local cabs from £15, Luton from £55, Heathrow £135. Call 01767 601-601.",
    keywords: "Sandy taxi, taxi Sandy SG19, Sandy railway station taxi, Beeston taxi, Blunham taxi, Moggerhanger taxi, Potton taxi, Sandy to Luton airport taxi, Sandy to Heathrow taxi, Sandy to Stansted taxi, RSPB The Lodge taxi, Jo's Rural Cars Sandy, 01767 601-601",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Sandy, Central Bedfordshire, SG19, United Kingdom',
    geoLat: '52.1292',
    geoLng: '-0.2966',
    heroImage: './assets/images/airport_luton.jpg',
    heroImageAlt: "Jo's Rural Cars Sandy SG19 local taxi and UK airport transfer fleet",
    theme: {
      navy: '#0A192F',
      navyLight: '#132C52',
      accent: '#E0A82E',
      accentSoft: '#FBECC9',
      badgeBg: 'rgba(16, 185, 129, 0.24)',
      highlight: '#059669'
    },
    heroBadge: 'Sandy SG19 • Sandy Station, Beeston, Blunham & A1 Corridor • 01767 601-601',
    heroHeading: '24/7 Local Taxis & Airport Transfers in Sandy (SG19)',
    heroSubtitle: 'Trusted Central Bedfordshire private hire stationed along the A1 corridor for Sandy Town Centre, Sandy Railway Station, Beeston, Girtford, Seddington, Blunham, Moggerhanger, Tempsford & Potton. Local journeys from £15 and fixed airport fares.',
    heroMetrics: [
      { value: 'SG19', label: 'Sandy & Village Base' },
      { value: '£15', label: 'Local Sandy Rides' },
      { value: '£55', label: 'Sandy → Luton (LTN)' },
      { value: '24/7', label: '01767 601-601 Desk' }
    ],
    defaultPickup: 'Sandy Railway Station, SG19',
    defaultDropoff: 'London Luton Airport (LTN)',
    corridorIntroTitle: 'Fast, Dependable Sandy SG19 Taxis Without Rank Waiting',
    corridorIntroText: 'Whether you are stepping off a late Great Northern train at Sandy Station, visiting RSPB The Lodge Nature Reserve, heading down the A1 to Luton or Heathrow, or travelling from Blunham, Moggerhanger, or Potton, Jo\'s Rural Cars Sandy guarantees punctual local drivers who know every SG19 lane.',
    localHighlights: [
      {
        icon: '🚆',
        title: 'Sandy Railway Station Commuter Pickups',
        text: 'Pre-booked early-morning drop-offs and late-evening pickups right outside Sandy Station (East Coast Main Line to London King\'s Cross & Peterborough) so you are never stranded when local ranks are empty.'
      },
      {
        icon: '🌿',
        title: 'Beeston, Blunham, Moggerhanger & RSPB Lodge',
        text: 'Dedicated coverage across Seddington, Girtford, Beeston Green, Tempsford, Everton, Gamlingay, Potton, and RSPB The Lodge—villages where app-based cabs routinely cancel.'
      },
      {
        icon: '✈️',
        title: 'Fixed Airport Transfers from Sandy SG19',
        text: 'Direct door-to-terminal saloons, estates, and 8-seater MPVs from Sandy to Luton (£55), Stansted (£100), Heathrow (£135), Birmingham (£190), and Gatwick (£220) with flight monitoring included.'
      },
      {
        icon: '📞',
        title: 'Instant Local 01767 Landline Dispatch',
        text: 'Speak directly with our local Bedfordshire dispatchers on 01767 601-601 (or 01462 667-667) or check exact start-to-end mileage online at josruralcars.co.uk before confirming.'
      }
    ],
    routesTitle: 'Popular Sandy (SG19) Local & Airport Fixed Fares',
    routesSubtitle: 'Guaranteed Saloon fares from Sandy with zero surge multipliers and £2.50/mile UK out-of-area pricing.',
    routes: [
      { from: 'Sandy Town / Station (SG19)', to: 'Biggleswade Market Square / Retail Park (SG18)', miles: 4, duration: '8–12 min', fare: 15 },
      { from: 'Sandy (SG19)', to: 'Potton / Blunham / Moggerhanger', miles: 4, duration: '8–11 min', fare: 15 },
      { from: 'Sandy (SG19)', to: 'Upper Caldecote / Ickwell / Northill', miles: 4, duration: '9–12 min', fare: 15 },
      { from: 'Sandy (SG19)', to: 'Bedford Hospital & Midland Station (MK40)', miles: 9, duration: '16–22 min', fare: 22 },
      { from: 'Sandy / Beeston (SG19)', to: 'London Luton Airport (LTN)', miles: 21, duration: '30–40 min', fare: 55 },
      { from: 'Sandy / Potton (SG19)', to: 'Cambridge City & Addenbrooke\'s (CB2)', miles: 20, duration: '28–38 min', fare: 52 },
      { from: 'Sandy (SG19)', to: 'London Stansted Airport (STN)', miles: 40, duration: '50–60 min', fare: 100 },
      { from: 'Sandy (SG19)', to: 'London Heathrow Airport (LHR)', miles: 54, duration: '65–80 min', fare: 135 }
    ],
    areasTitle: 'Sandy Neighbourhoods & Surrounding SG19 Villages Served',
    areasSubtitle: 'Local private hire and executive airport pickups across every Sandy street and neighbouring village.',
    areas: [
      { name: 'Sandy Town & Market Square', postcode: 'SG19 1', note: 'High Street, Sandye Place & Medical Centre' },
      { name: 'Sandy Railway Station', postcode: 'SG19 1AW', note: 'East Coast Main Line Commuter Pickups' },
      { name: 'Beeston & Seddington', postcode: 'SG19 1', note: 'A1 Corridor, Beeston Green & Residential' },
      { name: 'Girtford & Tempsford', postcode: 'SG19 1 / SG19 2', note: 'Girtford Bridge, A1 North & Millenium Park' },
      { name: 'Blunham & Moggerhanger', postcode: 'MK44 3', note: 'Moggerhanger Park, Hospice & Village Rides' },
      { name: 'Potton, Sutton & Everton', postcode: 'SG19 2', note: 'Market Square, Deepdale & Gamlingay Links' },
      { name: 'RSPB The Lodge & Everton Rd', postcode: 'SG19 2DL', note: 'Visitor Reserve & Rural Estate Transfers' },
      { name: 'St Neots & Great Barford', postcode: 'PE19 / MK44', note: 'A1 Northbound & River Great Ouse Corridor' }
    ],
    testimonials: [
      {
        quote: 'I commute through Sandy Station four days a week and Jo\'s Rural Cars have never once left me waiting in the rain. Calling 01767 601-601 gets a polite local driver every time.',
        author: 'Martin Gallagher',
        route: 'Sandy Railway Station → Beeston SG19'
      },
      {
        quote: 'Fixed £55 from our house near RSPB The Lodge to Luton Airport at 4 AM. Car was spotless, warm, and arrived ten minutes ahead of schedule.',
        author: 'Rachel & Paul Cooper',
        route: 'Sandy SG19 → Luton Airport (LTN)'
      },
      {
        quote: 'Booked an 8-seater V-Class from Blunham for a family holiday out of Heathrow T5. Plenty of room for six cases and zero hidden drop-off fees.',
        author: 'Helen Brooks',
        route: 'Blunham / Sandy → Heathrow Terminal 5'
      }
    ],
    faqs: [
      {
        q: 'How do I book a local taxi in Sandy (SG19) right now?',
        a: 'Call our local Sandy & Biggleswade landline directly on 01767 601-601, message us on WhatsApp (+44 7426 885604), or use the route calculator above to book online with live map mileage at josruralcars.co.uk.'
      },
      {
        q: 'Do you pick up late at night from Sandy Railway Station?',
        a: 'Yes. We provide pre-booked pickups for late-evening and weekend Great Northern trains arriving at Sandy Station, tracking live train arrival times so your driver waits if services are delayed.'
      },
      {
        q: 'How much is a fixed taxi from Sandy SG19 to Luton or Heathrow Airport?',
        a: 'Fixed Saloon fares from Sandy start from £55 to London Luton Airport (LTN), £100 to Stansted (STN), £135 to Heathrow (LHR), and £220 to Gatwick (LGW)—all inclusive of airport drop-off fees.'
      },
      {
        q: 'Do you cover villages around Sandy such as Beeston, Blunham, Moggerhanger, Tempsford, and Potton?',
        a: 'Yes! We operate across all SG19 and neighbouring MK44 villages including Beeston, Seddington, Girtford, Blunham, Moggerhanger, Tempsford, Everton, Potton, and Gamlingay with local fares starting at £15.'
      },
      {
        q: 'Can I book a Sandy taxi to Bedford Hospital or Addenbrooke\'s Cambridge?',
        a: 'Yes. We regularly carry passengers from Sandy to Bedford Hospital South Wing, Lister Hospital Stevenage, and Addenbrooke\'s Hospital Cambridge with return pickup waiting options.'
      },
      {
        q: 'Do you have 8-seater minibuses or estate cars available in Sandy?',
        a: 'Yes. Our fleet includes Executive Saloons, spacious Estates for extra luggage or pushchairs, and 8-seater Mercedes V-Class MPVs for group airport runs and wedding travel.'
      }
    ]
  },

  // =========================================================================
  // 2. BIGGLESWADE — www.josruralcarsbiggleswade.com (SG18)
  // =========================================================================
  {
    folder: '02-biggleswade',
    slug: 'biggleswade-sg18',
    shortLabel: 'Biggleswade Taxi (SG18)',
    brandTitle: "Jo's Rural Cars Biggleswade",
    brandSub: 'BIGGLESWADE SG18 • HOME DISPATCH HUB',
    pageTitle: "Biggleswade Taxi SG18 & Airport Cars | Jo's Rural Cars",
    metaDescription: "Biggleswade (SG18) local taxis & airport transfers covering Market Square, Kings Reach, A1 Retail Park, Station & Shuttleworth. Call 01767 601-601.",
    keywords: "Biggleswade taxi, taxi Biggleswade SG18, Biggleswade station taxi, Kings Reach Biggleswade taxi, A1 Retail Park taxi, Shuttleworth taxi, Langford taxi, Biggleswade to Luton airport, Biggleswade to Heathrow taxi, Biggleswade cabs 01767, Jo's Rural Cars Biggleswade",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Biggleswade, Central Bedfordshire, SG18, United Kingdom',
    geoLat: '52.0853',
    geoLng: '-0.2654',
    heroImage: './assets/images/hero_car.jpg',
    heroImageAlt: "Jo's Rural Cars Biggleswade SG18 executive saloon and local taxi dispatch",
    theme: {
      navy: '#0B162C',
      navyLight: '#162B52',
      accent: '#D4A437',
      accentSoft: '#F6E7BE',
      badgeBg: 'rgba(29, 78, 216, 0.28)',
      highlight: '#1D4ED8'
    },
    heroBadge: 'Biggleswade SG18 Home Base • Market Square, Kings Reach & A1 Retail Park',
    heroHeading: 'Biggleswade\'s 24/7 Local Taxi & Executive Airport Service',
    heroSubtitle: 'Headquartered right in Biggleswade (SG18) with our local 01767 601-601 dispatch desk. Serving Biggleswade Station, Market Square, Kings Reach, A1 Retail Park, Stratton Business Park, Langford, Dunton, Sutton & Shuttleworth with fixed transparent fares.',
    heroMetrics: [
      { value: '01767', label: 'Native Biggleswade Line' },
      { value: '£15', label: 'Local SG18 Minimum' },
      { value: '£55', label: 'Biggleswade → Luton' },
      { value: '5000+', label: 'Transfers Completed' }
    ],
    defaultPickup: 'Biggleswade Market Square, SG18',
    defaultDropoff: 'London Heathrow Terminal 5 (LHR)',
    corridorIntroTitle: 'Biggleswade\'s Trusted Local Private Hire & Chauffeur Team',
    corridorIntroText: 'From quick shopping runs to A1 Retail Park and school/commuter trips from Kings Reach to executive Mercedes airport transfers straight down the A1(M), Jo\'s Rural Cars Biggleswade delivers licensed Central Bedfordshire drivers, spotless vehicles, and guaranteed prices before you step aboard.',
    localHighlights: [
      {
        icon: '🏛️',
        title: 'Market Square, Kings Reach & A1 Retail Park',
        text: 'Rapid local pickups across every Biggleswade estate—Kings Reach, Drove Road, London Road, Saxon Drive, Shortmead Street, Stratton Business Park, and A1 Retail Park.'
      },
      {
        icon: '✈️',
        title: 'Shuttleworth Collection & Old Warden Events',
        text: 'Pre-booked wedding guest cars and airshow/event transfers to Shuttleworth House, The Swiss Garden, Jordan\'s Mill, and surrounding country venues without car-park queues.'
      },
      {
        icon: '🚆',
        title: 'Biggleswade Railway Station 24/7 Links',
        text: 'Reliable early-bird commuter drop-offs for fast London King\'s Cross trains and guaranteed late-night pickups when returning from Central London evenings out.'
      },
      {
        icon: '💷',
        title: 'All 5 Major UK Airports on Fixed Tariffs',
        text: 'Luton (£55), Stansted (£100), Heathrow (£135), Birmingham (£190), and Gatwick (£220)—every quote includes terminal drop-off charges, live flight monitoring, and 60 min arrivals wait.'
      }
    ],
    routesTitle: 'Popular Biggleswade (SG18) Local & Airport Fares',
    routesSubtitle: 'Guaranteed fixed Saloon prices starting from Biggleswade Market Square, Station, or Kings Reach.',
    routes: [
      { from: 'Biggleswade (SG18)', to: 'Sandy / Upper Caldecote / Langford', miles: 4, duration: '8–12 min', fare: 15 },
      { from: 'Biggleswade (SG18)', to: 'Shuttleworth / Old Warden / Potton', miles: 4, duration: '9–13 min', fare: 15 },
      { from: 'Biggleswade (SG18)', to: 'Shefford / Henlow / Arlesey Station', miles: 6, duration: '12–16 min', fare: 18 },
      { from: 'Biggleswade (SG18)', to: 'London Luton Airport (LTN)', miles: 19, duration: '28–38 min', fare: 55 },
      { from: 'Biggleswade (SG18)', to: 'London Stansted Airport (STN)', miles: 38, duration: '48–58 min', fare: 100 },
      { from: 'Biggleswade (SG18)', to: 'London Heathrow Airport (LHR)', miles: 52, duration: '65–80 min', fare: 135 },
      { from: 'Biggleswade (SG18)', to: 'Birmingham Airport (BHX)', miles: 76, duration: '85–100 min', fare: 190 },
      { from: 'Biggleswade (SG18)', to: 'London Gatwick Airport (LGW)', miles: 86, duration: '95–115 min', fare: 220 }
    ],
    areasTitle: 'Biggleswade Estates, Business Parks & SG18 Villages Covered',
    areasSubtitle: 'Local dispatch across all Biggleswade neighbourhoods and surrounding rural parishes.',
    areas: [
      { name: 'Biggleswade Town & Station', postcode: 'SG18 0 / SG18 8', note: 'Market Square, High St & Great Northern Rail' },
      { name: 'Kings Reach & Baden Powell Way', postcode: 'SG18 8', note: 'New Residential Estate, Schools & Shops' },
      { name: 'A1 Retail Park & London Rd', postcode: 'SG18 8NE', note: 'Retail Shopping & South Biggleswade' },
      { name: 'Stratton Business Park', postcode: 'SG18 8QB', note: 'Corporate Accounts & Industrial Logistics' },
      { name: 'Langford & Holme', postcode: 'SG18 9', note: 'Village Pickups & River Ivel Corridor' },
      { name: 'Shuttleworth & Old Warden', postcode: 'SG18 9EP', note: 'Airshows, Weddings & Swiss Garden' },
      { name: 'Dunton, Eyeworth & Wrestlingworth', postcode: 'SG18 8 / SG19', note: 'East SG18 Villages & Rural Pubs' },
      { name: 'Jordan\'s Mill & Broom', postcode: 'SG18 9JX', note: 'Riverside Venue & Shefford Road Links' }
    ],
    testimonials: [
      {
        quote: 'We live on Kings Reach in Biggleswade and use Jo\'s Rural Cars for every business flight out of Heathrow and Stansted. Always immaculate Mercedes cars and honest fixed fares.',
        author: 'Andrew & Nicola Kemp',
        route: 'Kings Reach Biggleswade → Heathrow T5'
      },
      {
        quote: 'Booked two 8-seater MPVs for wedding guests travelling from Biggleswade hotels to Shuttleworth House and back at midnight. Flawless timing and courteous chauffeurs.',
        author: 'Charlotte Davies',
        route: 'Biggleswade SG18 ↔ Shuttleworth House'
      },
      {
        quote: 'Best 01767 taxi number to keep saved in your phone. Quick pickup from Biggleswade Station after a late London meeting straight home to Langford.',
        author: 'Simon Pritchard',
        route: 'Biggleswade Station → Langford SG18'
      }
    ],
    faqs: [
      {
        q: 'What is the direct local phone number for a taxi in Biggleswade?',
        a: 'Call our native Biggleswade landline on 01767 601-601 anytime 24/7, or call 01462 667-667. You can also calculate exact per-mile fares and book online instantly at josruralcars.co.uk.'
      },
      {
        q: 'Do you cover Kings Reach, A1 Retail Park, and Stratton Business Park in Biggleswade?',
        a: 'Yes! All parts of Biggleswade—including Kings Reach, A1 Retail Park, Stratton Business Park, Shortmead Street, and Langford—are within minutes of our local drivers.'
      },
      {
        q: 'How much is a fixed taxi from Biggleswade SG18 to Heathrow, Luton, or Stansted?',
        a: 'Fixed Saloon airport transfers from Biggleswade start at £55 for Luton (LTN), £100 for Stansted (STN), £135 for Heathrow (LHR), £190 for Birmingham (BHX), and £220 for Gatwick (LGW).'
      },
      {
        q: 'Can I pre-book wedding or airshow taxis to Shuttleworth House & Old Warden?',
        a: 'Yes. We provide reliable pre-booked saloons and 8-seater MPVs for Shuttleworth airshows, private weddings, and functions at The Swiss Garden and Jordan\'s Mill.'
      },
      {
        q: 'Are your Biggleswade drivers licensed by Central Bedfordshire Council?',
        a: 'Yes. Every driver is fully vetted, DBS-checked, insured, and licensed for private hire, with clean modern saloons, estates, and Mercedes V-Class vehicles.'
      },
      {
        q: 'Can I pay by card, Apple Pay, or corporate account in Biggleswade?',
        a: 'Yes—pay securely online via Stripe/Apple Pay when booking at josruralcars.co.uk, or pay your driver by card or cash with instant email receipts.'
      }
    ]
  },

  // =========================================================================
  // 3. SHEFFORD — www.josruralcarsshefford.com (SG17)
  // =========================================================================
  {
    folder: '03-shefford',
    slug: 'shefford-sg17',
    shortLabel: 'Shefford Taxi (SG17)',
    brandTitle: "Jo's Rural Cars Shefford",
    brandSub: 'SHEFFORD SG17 • LOCAL CABS & AIRPORTS',
    pageTitle: "Shefford Taxi SG17 & Luton Airport Cars | Jo's Rural Cars",
    metaDescription: "Reliable 24/7 taxi in Shefford (SG17), Campton, Clifton, Meppershall & Southill. Fast Luton Airport runs from £50 & rail station links. Call 01462 667-667.",
    keywords: "Shefford taxi, taxi Shefford SG17, Shefford to Luton airport taxi, Campton taxi, Clifton Bedfordshire taxi, Meppershall taxi, Southill taxi, Shefford to Arlesey station taxi, Shefford to Heathrow taxi, Jo's Rural Cars Shefford, 01462 667-667",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Shefford, Central Bedfordshire, SG17, United Kingdom',
    geoLat: '52.0378',
    geoLng: '-0.3340',
    heroImage: './assets/images/car_mercedes_eclass_silver.jpg',
    heroImageAlt: "Jo's Rural Cars Shefford SG17 executive taxi serving High Street, Campton and Clifton",
    theme: {
      navy: '#0D1B2A',
      navyLight: '#1B334D',
      accent: '#D4A437',
      accentSoft: '#F3E5B8',
      badgeBg: 'rgba(15, 118, 110, 0.30)',
      highlight: '#0F766E'
    },
    heroBadge: 'Shefford SG17 • High Street, Campton, Clifton, Meppershall & A507',
    heroHeading: 'Shefford (SG17) Local Taxis & Fixed-Price Airport Cars',
    heroSubtitle: 'Door-to-door private hire across Shefford High Street, Campton, Clifton, Meppershall, Stanford, Southill, Broom, Haynes & Beadlow. Only 25 minutes from London Luton Airport (from £50) with rapid rail transfers to Arlesey, Biggleswade & Flitwick.',
    heroMetrics: [
      { value: 'SG17', label: 'Shefford & Villages' },
      { value: '£50', label: 'Shefford → Luton (LTN)' },
      { value: '£15', label: 'Station & Local Rides' },
      { value: '24/7', label: '01462 667-667 Line' }
    ],
    defaultPickup: 'Shefford High Street, SG17',
    defaultDropoff: 'London Luton Airport (LTN)',
    corridorIntroTitle: 'Built Around Shefford\'s A507 / A600 Crossroads & Surrounding Parishes',
    corridorIntroText: 'Because Shefford has no train station of its own, dependable local taxis are essential for catching London trains at Arlesey, Biggleswade, or Flitwick and reaching Luton, Stansted, or Heathrow stress-free. Our SG17 drivers know every country road through Campton, Clifton, Meppershall, and Southill.',
    localHighlights: [
      {
        icon: '🚆',
        title: 'Fast Rail Connections to Arlesey, Flitwick & Biggleswade',
        text: 'Daily commuter and weekend transfers from Shefford High Street, Campton, and Clifton straight to Arlesey (Great Northern), Flitwick (Thameslink), and Hitchin stations.'
      },
      {
        icon: '✈️',
        title: 'Only 25 Minutes to London Luton Airport (£50)',
        text: 'Direct A507/A6 and Clophill/Silsoe routing from Shefford to Luton Airport (LTN) from just £50 fixed—faster and more convenient than airport car parks.'
      },
      {
        icon: '🏘️',
        title: 'Campton, Clifton, Meppershall & Southill Villages',
        text: 'Full coverage for rural SG17 villages including Stanford, Broom, Haynes, Deadman\'s Cross, Ireland, and Upper Stondon—for evenings out, village weddings, and appointments.'
      },
      {
        icon: '📞',
        title: 'Two Direct Local Landlines — Zero Call Centres',
        text: 'Ring 01462 667-667 or 01767 601-601 anytime to speak to local dispatch, or get an instant per-mile map quote online at josruralcars.co.uk.'
      }
    ],
    routesTitle: 'Shefford (SG17) Local, Station & Airport Fixed Fares',
    routesSubtitle: 'Fixed Saloon starting rates from Shefford with Executive, Estate, and 8-Seater MPV options.',
    routes: [
      { from: 'Shefford High Street (SG17)', to: 'Chicksands / Campton / Clifton / Meppershall', miles: 3, duration: '6–10 min', fare: 15 },
      { from: 'Shefford (SG17)', to: 'Arlesey Railway Station (SG15)', miles: 5, duration: '10–14 min', fare: 15 },
      { from: 'Shefford (SG17)', to: 'Biggleswade Town & Station (SG18)', miles: 6, duration: '12–16 min', fare: 18 },
      { from: 'Shefford (SG17)', to: 'Hitchin Town / Flitwick Station', miles: 7, duration: '14–18 min', fare: 20 },
      { from: 'Shefford / Campton (SG17)', to: 'London Luton Airport (LTN)', miles: 15, duration: '24–32 min', fare: 50 },
      { from: 'Shefford (SG17)', to: 'London Stansted Airport (STN)', miles: 36, duration: '45–55 min', fare: 95 },
      { from: 'Shefford (SG17)', to: 'London Heathrow Airport (LHR)', miles: 51, duration: '62–78 min', fare: 135 },
      { from: 'Shefford (SG17)', to: 'London Gatwick Airport (LGW)', miles: 84, duration: '95–115 min', fare: 215 }
    ],
    areasTitle: 'Shefford Town & Surrounding SG17 Parishes Covered',
    areasSubtitle: '24/7 door-to-door private hire across Shefford and every neighbouring village.',
    areas: [
      { name: 'Shefford Town & High Street', postcode: 'SG17 5', note: 'Town Centre, Northbridge St & Health Centre' },
      { name: 'Campton & Campton Plantation', postcode: 'SG17 5', note: 'Village Green, Rectory Rd & Local Pickups' },
      { name: 'Clifton & Stanford', postcode: 'SG17 5', note: 'Broad St, Stockbridge Rd & School Runs' },
      { name: 'Meppershall', postcode: 'SG17 5', note: 'High St, Village Hall & Evening Returns' },
      { name: 'Southill & Broom', postcode: 'SG17 5 / SG18 9', note: 'Southill Park Estate, Weddings & Rural Lanes' },
      { name: 'Haynes & Deadman\'s Cross', postcode: 'MK45 3', note: 'A600 Corridor, Northwood End & Haynes Park' },
      { name: 'Chicksands & Beadlow', postcode: 'SG17 5', note: 'Priory House, MOD Base & Golf Club' },
      { name: 'Arlesey, Henlow & Flitwick Links', postcode: 'SG15 / SG16 / MK45', note: 'Fast Train Station Feeder Transfers' }
    ],
    testimonials: [
      {
        quote: 'Living in Campton just outside Shefford, getting a reliable 5 AM taxi to Luton used to be stressful. Jo\'s Rural Cars charged £50 flat and knew the quietest route straight down the A6.',
        author: 'Rebecca & Ian Forster',
        route: 'Campton / Shefford → Luton Airport (LTN)'
      },
      {
        quote: 'Booked a return taxi from Meppershall to Arlesey Station and back late Friday night. Driver was waiting right on the forecourt as our King\'s Cross train pulled in.',
        author: 'Daniel Hughes',
        route: 'Meppershall SG17 ↔ Arlesey Station'
      },
      {
        quote: 'Immaculate executive car for wedding guests attending Southill Park near Shefford. Polite, smartly dressed driver and simple card payment.',
        author: 'Victoria Langley',
        route: 'Shefford SG17 → Southill Park'
      }
    ],
    faqs: [
      {
        q: 'Which taxi number serves Shefford, Campton, Clifton, and Meppershall (SG17)?',
        a: 'Call our local dispatch lines on 01462 667-667 or 01767 601-601, message WhatsApp +44 7426 885604, or book online with live map mileage at josruralcars.co.uk.'
      },
      {
        q: 'How much is a fixed taxi from Shefford SG17 to London Luton Airport?',
        a: 'Fixed Saloon transfers from Shefford, Campton, Clifton, or Meppershall to Luton Airport (LTN) start from £50 all-inclusive—covering airport drop-off access and real-time flight tracking.'
      },
      {
        q: 'Can you take me from Shefford to Arlesey, Biggleswade, or Flitwick train stations?',
        a: 'Yes! Because Shefford is between three major rail lines, we run quick daily commuter transfers to Arlesey Station (10–14 min, from £15), Biggleswade Station (from £18), and Flitwick Thameslink (from £20).'
      },
      {
        q: 'Do you cover Haynes Park, Southill Park, and village pubs for evening return bookings?',
        a: 'Yes. Pre-book your outward and late-evening return pickups from Haynes Park, Southill Park, The White Hart, or Hitchin restaurants so your car is guaranteed when you are ready to leave.'
      },
      {
        q: 'What vehicles can I book in Shefford for family holidays?',
        a: 'We offer Executive Saloons (up to 3 passengers), Estates (4 passengers + large cases), and Luxury 8-Seater Mercedes V-Class MPVs carrying up to 8 passengers and 8 full suitcases.'
      },
      {
        q: 'How are journeys from Shefford to London or other UK cities calculated?',
        a: 'Out-of-area trips are transparently calculated at £2.50 per mile on our interactive map calculator at josruralcars.co.uk so you see your exact fixed price before booking.'
      }
    ]
  },

  // =========================================================================
  // 4. HENLOW — www.josruralcarshenlow.com (SG16)
  // =========================================================================
  {
    folder: '04-henlow',
    slug: 'henlow-sg16',
    shortLabel: 'Henlow Taxi (SG16)',
    brandTitle: "Jo's Rural Cars Henlow",
    brandSub: 'HENLOW SG16 • CHAMPNEYS, CAMP & AIRPORTS',
    pageTitle: "Henlow Taxi SG16, Henlow Camp & Champneys | Jo's Rural Cars",
    metaDescription: "24/7 taxis in Henlow, Henlow Camp, Champneys Health Spa & Lower Stondon (SG16). Arlesey Station in 5 min, Luton from £50, Heathrow £135. Call 01462 667-667.",
    keywords: "Henlow taxi, taxi Henlow SG16, Henlow Camp taxi, Champneys Henlow taxi, Lower Stondon taxi, Shillington taxi, Henlow to Arlesey station taxi, Henlow to Luton airport, Henlow to Heathrow chauffeur, Henlow to Hitchin taxi, Jo's Rural Cars Henlow, 01462 667-667",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Henlow, Central Bedfordshire, SG16, United Kingdom',
    geoLat: '52.0320',
    geoLng: '-0.2810',
    heroImage: './assets/images/car_executive.jpg',
    heroImageAlt: "Jo's Rural Cars Henlow SG16 luxury Mercedes chauffeur for Champneys Henlow and Henlow Camp",
    theme: {
      navy: '#0F172A',
      navyLight: '#1E293B',
      accent: '#D97706',
      accentSoft: '#FEF3C7',
      badgeBg: 'rgba(180, 83, 9, 0.30)',
      highlight: '#B45309'
    },
    heroBadge: 'Henlow SG16 • Henlow Village, Henlow Camp, Champneys Spa & Lower Stondon',
    heroHeading: 'Henlow (SG16), Henlow Camp & Champneys Executive Taxis',
    heroSubtitle: 'Dedicated 24/7 private hire serving Henlow Village, Henlow Camp, Champneys Henlow Health Resort, Lower Stondon, Stondon & Shillington. Five minutes from Arlesey Railway Station, £50 fixed to Luton Airport, and direct luxury Mercedes airport transfers.',
    heroMetrics: [
      { value: 'SG16', label: 'Henlow & Stondon Base' },
      { value: '5 Min', label: 'Henlow ↔ Arlesey Rail' },
      { value: 'VIP', label: 'Champneys Spa Cars' },
      { value: '01462', label: '667-667 Local Line' }
    ],
    defaultPickup: 'Henlow & Henlow Camp, SG16',
    defaultDropoff: 'London Luton Airport (LTN)',
    corridorIntroTitle: 'Executive Hospitality & Everyday Local Taxis for Henlow SG16',
    corridorIntroText: 'From five-star spa guests arriving at Champneys Henlow from Heathrow or Arlesey Station to Henlow Camp residents, Lower Stondon commuters, and families heading off to Luton or Stansted, Jo\'s Rural Cars Henlow delivers prompt, polished SG16 service round the clock.',
    localHighlights: [
      {
        icon: '✨',
        title: 'Champneys Henlow Health Spa Chauffeur Transfers',
        text: 'Refined Mercedes-Benz saloons and 8-seater V-Class MPVs for spa-day groups and weekend guests travelling between Champneys Henlow, Arlesey/Hitchin stations, Central London, and Heathrow.'
      },
      {
        icon: '🚆',
        title: '5-Minute Transfers to Arlesey & Hitchin Stations',
        text: 'Swift door-to-platform runs from Henlow High Street, Henlow Camp, and Lower Stondon straight to Arlesey Railway Station (from £15) and Hitchin Station (from £16).'
      },
      {
        icon: '🏘️',
        title: 'Henlow Camp, Lower Stondon & Shillington',
        text: 'Full local coverage across Henlow Camp, Mount Pleasant Golf Club, Lower Stondon, Upper Stondon, Shillington, Langford, and Clifton—daytime appointments or late-night returns.'
      },
      {
        icon: '✈️',
        title: 'Fixed Fares to Luton (£50), Stansted (£90) & Heathrow (£135)',
        text: 'All London airports covered on transparent fixed tariffs with terminal drop-off charges, live flight monitoring, and 60 minutes free return waiting.'
      }
    ],
    routesTitle: 'Henlow (SG16), Champneys & Lower Stondon Fixed Fares',
    routesSubtitle: 'All-inclusive Saloon prices from Henlow Village, Henlow Camp, or Champneys Henlow.',
    routes: [
      { from: 'Henlow / Henlow Camp (SG16)', to: 'Arlesey Railway Station (SG15)', miles: 3, duration: '5–9 min', fare: 15 },
      { from: 'Henlow / Lower Stondon (SG16)', to: 'Champneys Henlow / Clifton / Langford', miles: 3, duration: '6–10 min', fare: 15 },
      { from: 'Henlow / Lower Stondon (SG16)', to: 'Hitchin Town & Station (SG4–SG5)', miles: 5, duration: '10–15 min', fare: 16 },
      { from: 'Henlow (SG16)', to: 'Shefford / Biggleswade (SG17–SG18)', miles: 5, duration: '10–14 min', fare: 16 },
      { from: 'Henlow / Lower Stondon (SG16)', to: 'London Luton Airport (LTN)', miles: 14, duration: '22–30 min', fare: 50 },
      { from: 'Henlow / Henlow Camp (SG16)', to: 'London Stansted Airport (STN)', miles: 35, duration: '44–54 min', fare: 90 },
      { from: 'Henlow / Champneys (SG16)', to: 'London Heathrow Airport (LHR)', miles: 50, duration: '62–78 min', fare: 135 },
      { from: 'Champneys Henlow (SG16)', to: 'Central London / Mayfair (W1)', miles: 44, duration: '65–85 min', fare: 130 }
    ],
    areasTitle: 'Henlow, Henlow Camp & Neighbouring SG16 Areas Covered',
    areasSubtitle: 'Local private hire and spa chauffeur pickups across SG16 and borders.',
    areas: [
      { name: 'Henlow Village & High Street', postcode: 'SG16 6', note: 'Crown Pub, Church Rd & Residential Lanes' },
      { name: 'Henlow Camp & Bedford Rd', postcode: 'SG16 6DN', note: 'Camp Estates, Business Units & Commuters' },
      { name: 'Champneys Henlow Resort', postcode: 'SG16 6DB', note: 'VIP Spa Guest Pickups & Group MPVs' },
      { name: 'Lower Stondon & Upper Stondon', postcode: 'SG16 6', note: 'Station Rd, Mount Pleasant Golf & Village' },
      { name: 'Shillington & Pirton', postcode: 'SG5 3', note: 'Herts Border Villages & Country Pubs' },
      { name: 'Clifton & Langford', postcode: 'SG17 / SG18', note: 'Neighbouring Parishes & School Runs' },
      { name: 'Arlesey Railway Station', postcode: 'SG15 6XA', note: '5-Min Direct Link to London King\'s Cross' },
      { name: 'Hitchin & Letchworth', postcode: 'SG4–SG6', note: 'Town Centre Dining, Rail & Shopping' }
    ],
    testimonials: [
      {
        quote: 'Six friends booked a spa weekend at Champneys Henlow and used Jo\'s Rural Cars\' 8-seater V-Class from Hitchin Station and back to Heathrow. Pure luxury from start to finish.',
        author: 'Sarah-Jane Miller',
        route: 'Champneys Henlow SG16 → Heathrow (LHR)'
      },
      {
        quote: 'Super reliable for morning runs from Henlow Camp to Arlesey Station. Always answer 01462 667-667 quickly and never cancel last minute.',
        author: 'Craig Peterson',
        route: 'Henlow Camp SG16 → Arlesey Station'
      },
      {
        quote: 'Fixed £90 from Lower Stondon to Stansted Airport for an early 6 AM flight. Comfortable Mercedes Estate with room for three large cases.',
        author: 'Emma & Matt Foster',
        route: 'Lower Stondon SG16 → Stansted Airport'
      }
    ],
    faqs: [
      {
        q: 'Do you provide transfers to and from Champneys Henlow Health Spa?',
        a: 'Yes! We are the local specialists for Champneys Henlow (SG16 6DB), offering luxury Mercedes saloons and 8-seater V-Class MPVs from Arlesey Station, Hitchin Station, Central London, Luton, and Heathrow.'
      },
      {
        q: 'What phone number should I call for a taxi in Henlow or Lower Stondon?',
        a: 'Call our local 01462 667-667 dispatch line (or 01767 601-601) 24 hours a day, message WhatsApp +44 7426 885604, or pre-book online at josruralcars.co.uk.'
      },
      {
        q: 'How quickly can a taxi get from Henlow or Henlow Camp to Arlesey Railway Station?',
        a: 'Arlesey Station is only 5–9 minutes from Henlow Village and Henlow Camp, with local fixed fares starting at £15.'
      },
      {
        q: 'How much is a fixed taxi from Henlow SG16 to Luton, Stansted, or Heathrow?',
        a: 'Fixed Saloon quotes from Henlow or Lower Stondon start at £50 for Luton (LTN), £90 for Stansted (STN), £135 for Heathrow (LHR), and £215 for Gatwick (LGW).'
      },
      {
        q: 'Can you collect groups of 5 to 8 passengers in Henlow for nights out in Hitchin or airport trips?',
        a: 'Yes. Our Luxury 8-Seater Mercedes V-Class MPVs are ideal for spa weekends, Hitchin restaurant evenings, weddings, and family airport transfers.'
      },
      {
        q: 'Do you cover Shillington, Mount Pleasant Golf Club, and Upper Stondon?',
        a: 'Yes—we cover all SG16 and neighbouring SG5 villages including Shillington, Lower Stondon, Upper Stondon, Mount Pleasant, and Clifton 24/7.'
      }
    ]
  },

  // =========================================================================
  // 5. CHICKSANDS — www.josruralcarschicksands.com (SG17)
  // =========================================================================
  {
    folder: '05-chicksands',
    slug: 'chicksands-sg17',
    shortLabel: 'Chicksands Taxi (SG17)',
    brandTitle: "Jo's Rural Cars Chicksands",
    brandSub: 'CHICKSANDS SG17 • MOD, PRIORY HOUSE & AIRPORTS',
    pageTitle: "Chicksands Taxi SG17, MOD & Priory House | Jo's Rural Cars",
    metaDescription: "Vetted 24/7 taxis for MOD Chicksands, Central Beds Council Priory House, Bike Park & SG17 villages. Luton £50, Flitwick/Arlesey rail links. 01462 667-667.",
    keywords: "Chicksands taxi, MOD Chicksands taxi, Priory House Chicksands taxi, Chicksands Bike Park taxi, Chicksands to Luton airport, Chicksands to Flitwick station, Chicksands to Arlesey station, Chicksands to Heathrow taxi, Haynes taxi, Clophill taxi, Jo's Rural Cars Chicksands",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Chicksands, Central Bedfordshire, SG17, United Kingdom',
    geoLat: '52.0439',
    geoLng: '-0.3547',
    heroImage: './assets/images/airport_heathrow.jpg',
    heroImageAlt: "Jo's Rural Cars Chicksands SG17 vetted private hire serving MOD Chicksands and Priory House",
    theme: {
      navy: '#111827',
      navyLight: '#1E2A3A',
      accent: '#C89B3C',
      accentSoft: '#FDE68A',
      badgeBg: 'rgba(37, 99, 235, 0.28)',
      highlight: '#2563EB'
    },
    heroBadge: 'Chicksands SG17 • MOD Chicksands, Priory House HQ & Rowney Warren',
    heroHeading: 'Chicksands (SG17) Vetted Taxis & Airport Transfers',
    heroSubtitle: 'Discreet, punctual, DBS-vetted private hire serving MOD Chicksands, Central Bedfordshire Council (Priory House), Chicksands Priory, Chicksands Bike Park, Campton, Haynes, Clophill & Silsoe. Direct rail links to Flitwick & Arlesey and fixed airport runs from £50.',
    heroMetrics: [
      { value: 'Vetted', label: 'Licensed & DBS Drivers' },
      { value: '£50', label: 'Chicksands → Luton' },
      { value: '15 Min', label: 'To Flitwick / Arlesey' },
      { value: '24/7', label: '01462 & 01767 Lines' }
    ],
    defaultPickup: 'Chicksands, Central Bedfordshire, SG17',
    defaultDropoff: 'London Luton Airport (LTN)',
    corridorIntroTitle: 'Trusted by MOD Personnel, Council Visitors & SG17 Residents',
    corridorIntroText: 'Positioned along the A507 between Shefford and Clophill, Chicksands attracts defence personnel, international trainees, council executives at Priory House, and mountain bikers at Rowney Warren. Jo\'s Rural Cars provides reliable pre-booked pickups right at main reception gates with itemised expense receipts.',
    localHighlights: [
      {
        icon: '🛡️',
        title: 'MOD Chicksands & Defence Visitor Pickups',
        text: 'Punctual, security-aware licensed drivers familiar with MOD Chicksands main gate / visitor reception procedures, serving UK and NATO/international personnel travelling to Heathrow, Luton, and rail stations.'
      },
      {
        icon: '🏛️',
        title: 'Central Bedfordshire Council — Priory House',
        text: 'Executive saloons for officials, consultants, and contractors attending meetings at Priory House (SG17 5TQ) with direct links to Flitwick Thameslink, Arlesey, and Bedford stations.'
      },
      {
        icon: '🚴',
        title: 'Chicksands Bike Park & Estate Cars',
        text: 'Need extra boot room for luggage, military kit bags, or cycling gear heading to Rowney Warren Woods / Chicksands Bike Park? Choose our Executive Estates or 8-Seater MPVs.'
      },
      {
        icon: '✈️',
        title: 'Fixed-Price UK Airports & Expense Receipts',
        text: 'Luton (£50), Stansted (£100), Heathrow (£135), Birmingham (£185), and Gatwick (£215)—all with instant electronic receipts suitable for military or corporate travel claims.'
      }
    ],
    routesTitle: 'Chicksands (SG17) Rail, Local & Airport Fixed Fares',
    routesSubtitle: 'Transparent fixed Saloon rates from MOD Chicksands, Priory House, and surrounding villages.',
    routes: [
      { from: 'Chicksands / Priory House (SG17)', to: 'Shefford High Street / Campton / Beadlow', miles: 3, duration: '6–9 min', fare: 15 },
      { from: 'Chicksands (SG17)', to: 'Flitwick Station (Thameslink) / Ampthill', miles: 6, duration: '12–16 min', fare: 18 },
      { from: 'Chicksands (SG17)', to: 'Arlesey Railway Station (Great Northern)', miles: 6, duration: '12–17 min', fare: 18 },
      { from: 'Chicksands (SG17)', to: 'Bedford Town & Midland Station (MK40)', miles: 10, duration: '18–24 min', fare: 24 },
      { from: 'Chicksands / Haynes (SG17)', to: 'London Luton Airport (LTN)', miles: 15, duration: '24–32 min', fare: 50 },
      { from: 'Chicksands (SG17)', to: 'London Stansted Airport (STN)', miles: 38, duration: '48–58 min', fare: 100 },
      { from: 'Chicksands (SG17)', to: 'London Heathrow Airport (LHR)', miles: 52, duration: '64–80 min', fare: 135 },
      { from: 'Chicksands (SG17)', to: 'Birmingham Airport (BHX)', miles: 74, duration: '82–96 min', fare: 185 }
    ],
    areasTitle: 'Chicksands Landmarks & Neighbouring Villages Served',
    areasSubtitle: 'Pre-booked taxis covering every SG17 & MK45 destination around Chicksands.',
    areas: [
      { name: 'MOD Chicksands Main Gate', postcode: 'SG17 5PR', note: 'Personnel, Visitors & Airport Transfers' },
      { name: 'Priory House (Council HQ)', postcode: 'SG17 5TQ', note: 'Executive Meetings & Station Pickups' },
      { name: 'Chicksands Priory & Woods', postcode: 'SG17 5QT', note: 'Historic Venue, Rowney Warren & Bike Park' },
      { name: 'Beadlow & Clophill', postcode: 'SG17 5 / MK45 4', note: 'A507/A6 Junction, Manor & Village Pubs' },
      { name: 'Haynes & Haynes West End', postcode: 'MK45 3', note: 'Haynes Church End & Rural Cottages' },
      { name: 'Campton & Shefford', postcode: 'SG17 5', note: '2–5 Min Local Runs & Shopping' },
      { name: 'Silsoe & Wrest Park', postcode: 'MK45 4', note: 'English Heritage Weddings & A6 Corridor' },
      { name: 'Flitwick & Arlesey Stations', postcode: 'MK45 / SG15', note: 'Thameslink & East Coast Rail Links' }
    ],
    testimonials: [
      {
        quote: 'Used Jo\'s Rural Cars throughout a 6-month posting at MOD Chicksands for Heathrow and Flitwick Station runs. Always on time at the gate with clear receipts for travel claims.',
        author: 'Maj. Owen Reynolds',
        route: 'MOD Chicksands → Heathrow Terminal 5'
      },
      {
        quote: 'Seamless pickup from Flitwick Station to Priory House for a full-day council meeting and direct return. Professional, quiet executive saloon.',
        author: 'Claire Henderson',
        route: 'Flitwick Station ↔ Priory House Chicksands'
      },
      {
        quote: 'Booked an Estate car from Chicksands to Luton Airport with heavy kit bags and suitcases—effortless £50 fixed fare and friendly local driver.',
        author: 'Luke & Megan Shaw',
        route: 'Chicksands SG17 → Luton Airport (LTN)'
      }
    ],
    faqs: [
      {
        q: 'Can your drivers pick up and drop off at MOD Chicksands main gate?',
        a: 'Yes. Our DBS-vetted, council-licensed drivers regularly collect and drop off military personnel, contractors, and international visitors at MOD Chicksands main gate and visitor reception.'
      },
      {
        q: 'Do you provide itemised receipts for MOD and Central Bedfordshire Council expenses?',
        a: 'Yes. Bookings completed online at josruralcars.co.uk or paid by card include clean itemised digital receipts showing pickup, drop-off, date, and fixed fare.'
      },
      {
        q: 'Which railway stations are closest to Chicksands for London trains?',
        a: 'Both Flitwick Station (Thameslink to St Pancras/Luton/Gatwick) and Arlesey Station (Great Northern to King\'s Cross) are just 12–17 minutes from Chicksands, with fixed transfers from £18.'
      },
      {
        q: 'How much is a fixed taxi from Chicksands SG17 to Luton or Heathrow Airport?',
        a: 'Fixed Saloon quotes start from £50 to London Luton Airport (LTN), £100 to Stansted (STN), £135 to Heathrow (LHR), and £185 to Birmingham (BHX).'
      },
      {
        q: 'Can I book an Estate car or MPV for heavy kit bags or visits to Chicksands Bike Park?',
        a: 'Yes. Select our Executive Estate (4 passengers + generous luggage space) or Luxury 8-Seater MPV for extra bags, group training detachments, or outdoor equipment.'
      },
      {
        q: 'Which landline connects fastest for Chicksands, Clophill, Haynes, and Silsoe?',
        a: 'Call 01462 667-667 or 01767 601-601 anytime 24/7, or book directly on the interactive route map at josruralcars.co.uk.'
      }
    ]
  },

  // =========================================================================
  // 6. ARLESEY — www.josruralcarsarlesey.com (SG15)
  // =========================================================================
  {
    folder: '06-arlesey',
    slug: 'arlesey-sg15',
    shortLabel: 'Arlesey Taxi (SG15)',
    brandTitle: "Jo's Rural Cars Arlesey",
    brandSub: 'ARLESEY SG15 • STATION, FAIRFIELD & AIRPORTS',
    pageTitle: "Arlesey Taxi SG15, Station & Fairfield Park | Jo's Rural Cars",
    metaDescription: "24/7 taxi in Arlesey (SG15), Arlesey Railway Station, Fairfield Park & Stotfold. Luton Airport from £45, Stansted £90, Heathrow £132. Call 01462 667-667.",
    keywords: "Arlesey taxi, taxi Arlesey SG15, Arlesey railway station taxi, Fairfield Park taxi, Stotfold taxi, Arlesey to Luton airport taxi, Arlesey to Stansted taxi, Arlesey to Heathrow taxi, Arlesey to Hitchin taxi, Jo's Rural Cars Arlesey, 01462 667-667",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Arlesey, Central Bedfordshire, SG15, United Kingdom',
    geoLat: '52.0125',
    geoLng: '-0.2643',
    heroImage: './assets/images/airport_stansted.jpg',
    heroImageAlt: "Jo's Rural Cars Arlesey SG15 station taxis and fixed-price airport cars",
    theme: {
      navy: '#0B132B',
      navyLight: '#1C2541',
      accent: '#DEB13B',
      accentSoft: '#FEF0C7',
      badgeBg: 'rgba(59, 130, 246, 0.28)',
      highlight: '#3B82F6'
    },
    heroBadge: 'Arlesey SG15 • Arlesey Station, Fairfield Park, Stotfold & A1(M) J10',
    heroHeading: 'Arlesey (SG15) Station Taxis & Direct Airport Transfers',
    heroSubtitle: 'Your local 01462 667-667 taxi service covering Arlesey High Street, Arlesey Railway Station, Church End, Fairfield Park, Stotfold & Astwick. Direct A507 & A1(M) J10 links with Luton Airport from £45 and Stansted Airport from £90.',
    heroMetrics: [
      { value: 'SG15', label: 'Arlesey Station Hub' },
      { value: '£45', label: 'Arlesey → Luton (LTN)' },
      { value: '£90', label: 'Arlesey → Stansted' },
      { value: '01462', label: 'Native Arlesey Code' }
    ],
    defaultPickup: 'Arlesey Railway Station, SG15',
    defaultDropoff: 'London Stansted Airport (STN)',
    corridorIntroTitle: 'Fast Station Transfers & A1(M) J10 Airport Access from Arlesey',
    corridorIntroText: 'Sitting right on the East Coast Main Line and minutes from A1(M) Junction 10 and the A507, Arlesey is the premier rail gateway for Fairfield Park, Stotfold, Henlow, and Lower Stondon. Jo\'s Rural Cars Arlesey keeps commuters moving early morning and late night with guaranteed fixed prices.',
    localHighlights: [
      {
        icon: '🚆',
        title: 'Arlesey Railway Station Forecourt Pickups',
        text: 'Dedicated station transfers connecting London King\'s Cross and St Pancras trains directly to Fairfield Park, Stotfold, Henlow, Lower Stondon, Shefford, and Letchworth.'
      },
      {
        icon: '🏡',
        title: 'Fairfield Park, Stotfold & Church End',
        text: 'Rapid local cabs throughout Arlesey High Street, Chase House, Fairfield Hall, Fairfield Park (SG5), Stotfold, and Astwick—starting at just £15.'
      },
      {
        icon: '✈️',
        title: 'Luton (£45), Stansted (£90) & Heathrow (£132)',
        text: 'Quick A505 access to Luton Airport in 20–28 minutes and smooth A505/M11 runs to Stansted without paying expensive airport parking or rail changes.'
      },
      {
        icon: '📞',
        title: 'Native 01462 667-667 Local Dispatch',
        text: 'Call our local 01462 number anytime 24/7 or book online via josruralcars.co.uk with transparent route-map mileage and instant confirmation.'
      }
    ],
    routesTitle: 'Arlesey (SG15), Fairfield Park & Stotfold Fixed Fares',
    routesSubtitle: 'Fixed Saloon starting estimates with zero late-night surge charges.',
    routes: [
      { from: 'Arlesey Station / High St (SG15)', to: 'Fairfield Park / Stotfold / Henlow', miles: 3, duration: '6–10 min', fare: 15 },
      { from: 'Arlesey (SG15)', to: 'Lower Stondon / Champneys Henlow', miles: 4, duration: '8–11 min', fare: 15 },
      { from: 'Arlesey (SG15)', to: 'Hitchin / Letchworth Garden City (SG5–SG6)', miles: 5, duration: '10–14 min', fare: 15 },
      { from: 'Arlesey (SG15)', to: 'Shefford / Biggleswade (SG17–SG18)', miles: 6, duration: '11–15 min', fare: 16 },
      { from: 'Arlesey / Fairfield Park (SG15)', to: 'London Luton Airport (LTN)', miles: 13, duration: '20–28 min', fare: 45 },
      { from: 'Arlesey / Stotfold (SG15)', to: 'London Stansted Airport (STN)', miles: 34, duration: '42–52 min', fare: 90 },
      { from: 'Arlesey (SG15)', to: 'London Heathrow Airport (LHR)', miles: 49, duration: '58–72 min', fare: 132 },
      { from: 'Arlesey (SG15)', to: 'London Gatwick Airport (LGW)', miles: 82, duration: '90–110 min', fare: 215 }
    ],
    areasTitle: 'Arlesey, Fairfield Park & Surrounding SG15/SG5 Areas',
    areasSubtitle: 'Door-to-door licensed taxis serving Arlesey and the Bedfordshire–Hertfordshire border.',
    areas: [
      { name: 'Arlesey Railway Station', postcode: 'SG15 6XA', note: 'Great Northern & Thameslink Pickups' },
      { name: 'Arlesey High St & Church End', postcode: 'SG15 6', note: 'Village Centre, Medical Centre & Schools' },
      { name: 'Fairfield Park & Fairfield Hall', postcode: 'SG5 4', note: 'Bannatyne Spa, Park Estates & Commuters' },
      { name: 'Stotfold & Astwick', postcode: 'SG5 4', note: 'Stotfold Mill, High St & A1(M) J10' },
      { name: 'Letchworth Garden City', postcode: 'SG6', note: '5–10 Min Border Transfers & Business Park' },
      { name: 'Hitchin & Ickleford', postcode: 'SG4 / SG5', note: 'Evening Dining, Rail & Shopping Runs' },
      { name: 'Henlow & Lower Stondon', postcode: 'SG16 6', note: 'Direct Feeder Rides to Arlesey Rail' },
      { name: 'Baldock & A1(M) Corridor', postcode: 'SG7', note: 'Rapid Southbound London & Airport Access' }
    ],
    testimonials: [
      {
        quote: 'Live in Fairfield Park and commute from Arlesey Station. Jo\'s Rural Cars are always my first call on 01462 667-667—especially for late trains and early Luton flights (£45 fixed!).',
        author: 'James & Kelly Barker',
        route: 'Fairfield Park / Arlesey → Luton Airport'
      },
      {
        quote: 'Fantastic fixed £90 transfer from Arlesey High Street to Stansted for our family holiday. Driver met us inside arrivals even though our flight was delayed an hour.',
        author: 'Neil Robertson',
        route: 'Arlesey SG15 ↔ Stansted Airport (STN)'
      },
      {
        quote: 'Reliable local cab from Stotfold to Lister Hospital and back. Courteous, patient driver and clean comfortable car.',
        author: 'Margaret Ellis',
        route: 'Stotfold / Arlesey → Lister Hospital'
      }
    ],
    faqs: [
      {
        q: 'What is the local 01462 telephone number for a taxi at Arlesey Station?',
        a: 'Call 01462 667-667 (or 01767 601-601) 24/7 for immediate dispatch to Arlesey Railway Station, Arlesey High Street, Fairfield Park, and Stotfold, or book online at josruralcars.co.uk.'
      },
      {
        q: 'Do you cover Fairfield Park and Stotfold right next to Arlesey?',
        a: 'Yes! Fairfield Park, Fairfield Hall, Bannatyne Health Club, Stotfold, and Astwick are right beside Arlesey and covered 24/7 with local rides starting at £15.'
      },
      {
        q: 'How much is a fixed taxi from Arlesey SG15 to Luton or Stansted Airport?',
        a: 'Fixed Saloon airport transfers from Arlesey start from £45 to London Luton Airport (LTN), £90 to London Stansted (STN), £132 to Heathrow (LHR), and £215 to Gatwick (LGW).'
      },
      {
        q: 'Can I pre-book a late-night pickup from Arlesey Railway Station after a night in London?',
        a: 'Yes—pre-booking guarantees a licensed driver waiting on the station forecourt for your exact train arrival, even after midnight when no taxis are at the rank.'
      },
      {
        q: 'Do you offer hospital and station runs from Arlesey to Lister Hospital Stevenage or Hitchin?',
        a: 'Yes. We provide punctual door-to-door runs to Lister Hospital Stevenage, Hitchin, Letchworth, and Bedford Hospital with optional return waiting.'
      },
      {
        q: 'Can I book an 8-seater MPV in Arlesey for group airport travel?',
        a: 'Yes. Our Mercedes V-Class 8-seater MPVs accommodate up to 8 passengers and 8 full suitcases, with child seats available on request.'
      }
    ]
  },

  // =========================================================================
  // 7. UPPER CALDECOTE — www.josruralcarsuppercaldecote.com (SG18)
  // =========================================================================
  {
    folder: '07-upper-caldecote',
    slug: 'upper-caldecote-sg18',
    shortLabel: 'Upper Caldecote Taxi (SG18)',
    brandTitle: "Jo's Rural Cars Upper Caldecote",
    brandSub: 'UPPER CALDECOTE SG18 • RURAL & AIRPORT CARS',
    pageTitle: "Upper Caldecote Taxi SG18 & Airport Cars | Jo's Rural Cars",
    metaDescription: "Dedicated 24/7 village taxi for Upper Caldecote, Lower Caldecote, Northill, Ickwell & Old Warden (SG18). Stations 5 min, Luton £55. Call 01767 601-601.",
    keywords: "Upper Caldecote taxi, Lower Caldecote taxi, Caldecote SG18 taxi, Northill taxi, Ickwell taxi, Old Warden taxi, Upper Caldecote to Biggleswade station, Upper Caldecote to Sandy station, Upper Caldecote to Luton airport, Upper Caldecote to Heathrow taxi, Jo's Rural Cars Upper Caldecote",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Upper Caldecote, Central Bedfordshire, SG18, United Kingdom',
    geoLat: '52.1046',
    geoLng: '-0.2899',
    heroImage: './assets/images/car_mercedes_eclass_white.jpg',
    heroImageAlt: "Jo's Rural Cars Upper Caldecote SG18 rural private hire serving Northill, Ickwell and Caldecote",
    theme: {
      navy: '#102033',
      navyLight: '#1B3554',
      accent: '#C89B3C',
      accentSoft: '#F6E8C3',
      badgeBg: 'rgba(22, 101, 52, 0.34)',
      highlight: '#15803D'
    },
    heroBadge: 'Upper Caldecote SG18 • Lower Caldecote, Northill, Ickwell & Old Warden',
    heroHeading: 'Upper Caldecote (SG18) Rural Taxis & Airport Transfers',
    heroSubtitle: 'Dependable countryside private hire dedicated to Upper Caldecote, Lower Caldecote, Northill, Ickwell Green, Thorncote Green, Hatch & Old Warden. Five minutes from Biggleswade & Sandy Railway Stations and direct fixed-fare UK airport transfers.',
    heroMetrics: [
      { value: 'SG18', label: 'Caldecote & Northill' },
      { value: '5 Min', label: 'To Biggleswade / Sandy' },
      { value: '£55', label: 'Caldecote → Luton' },
      { value: '24/7', label: '01767 601-601 Desk' }
    ],
    defaultPickup: 'Upper Caldecote, Central Bedfordshire, SG18',
    defaultDropoff: 'London Luton Airport (LTN)',
    corridorIntroTitle: 'Rural Bedfordshire Reliability Where Rideshare Apps Disappear',
    corridorIntroText: 'Nestled between Sandy and Biggleswade just west of the A1, Upper Caldecote, Lower Caldecote, Northill, and Ickwell Green deserve a local private hire service that actually turns up on quiet rural lanes at 4:00 AM or midnight. Jo\'s Rural Cars knows every SG18 lane by heart.',
    localHighlights: [
      {
        icon: '🏡',
        title: 'Upper & Lower Caldecote Village Specialists',
        text: 'Confirmed door-to-door pickups along Hitchin Road, Biggleswade Road, Harvey Close, Pound Close, and Lower Caldecote—no cancellations or rural surcharges.'
      },
      {
        icon: '🌳',
        title: 'Northill, Ickwell Green, Hatch & Old Warden',
        text: 'Dedicated coverage across Northill, Ickwell (including May Day & cricket club events), Thorncote Green, Hatch, Beeston, and Shuttleworth / Old Warden wedding venues.'
      },
      {
        icon: '🚆',
        title: '5–7 Min Commuter Runs to Biggleswade & Sandy Stations',
        text: 'Quick morning drop-offs and guaranteed evening returns from both Biggleswade and Sandy Great Northern stations for stress-free London King\'s Cross commuting.'
      },
      {
        icon: '✈️',
        title: 'Fixed Airport Transfers Straight from Your Door',
        text: 'Direct fixed Saloon, Estate, and 8-Seater MPV fares from Upper Caldecote to Luton (£55), Stansted (£100), Heathrow (£135), Birmingham (£190), and Gatwick (£220).'
      }
    ],
    routesTitle: 'Upper Caldecote (SG18) Local & Airport Fixed Fares',
    routesSubtitle: 'Guaranteed door-to-door Saloon estimates from Upper & Lower Caldecote with flight monitoring.',
    routes: [
      { from: 'Upper Caldecote (SG18)', to: 'Biggleswade Station / Market Square / Retail Park', miles: 3, duration: '6–9 min', fare: 15 },
      { from: 'Upper Caldecote (SG18)', to: 'Sandy Railway Station / Town Centre (SG19)', miles: 3, duration: '6–10 min', fare: 15 },
      { from: 'Upper Caldecote (SG18)', to: 'Northill / Ickwell / Old Warden / Shuttleworth', miles: 3, duration: '5–9 min', fare: 15 },
      { from: 'Upper Caldecote (SG18)', to: 'Bedford Hospital & Midland Station (MK40)', miles: 9, duration: '16–22 min', fare: 22 },
      { from: 'Upper / Lower Caldecote (SG18)', to: 'London Luton Airport (LTN)', miles: 20, duration: '28–38 min', fare: 55 },
      { from: 'Upper Caldecote (SG18)', to: 'London Stansted Airport (STN)', miles: 39, duration: '48–58 min', fare: 100 },
      { from: 'Upper Caldecote (SG18)', to: 'London Heathrow Airport (LHR)', miles: 53, duration: '65–80 min', fare: 135 },
      { from: 'Upper Caldecote (SG18)', to: 'London Gatwick Airport (LGW)', miles: 86, duration: '95–115 min', fare: 220 }
    ],
    areasTitle: 'Upper Caldecote & Surrounding Rural SG18 Hamlets Served',
    areasSubtitle: 'Guaranteed local village pickups across Northill parish and the A1 corridor.',
    areas: [
      { name: 'Upper Caldecote Village', postcode: 'SG18 9', note: 'Hitchin Rd, Biggleswade Rd & Village Green' },
      { name: 'Lower Caldecote', postcode: 'SG18 9', note: 'A1 Access, Rural Lanes & Farm Cottages' },
      { name: 'Northill & The Crown', postcode: 'SG18 9AA', note: 'Ickwell Rd, Church & Evening Returns' },
      { name: 'Ickwell & Ickwell Green', postcode: 'SG18 9EE', note: 'Maypole Green, Cricket Club & Rural Homes' },
      { name: 'Old Warden & Shuttleworth', postcode: 'SG18 9EP', note: 'The Hare & Hounds, Weddings & Airshows' },
      { name: 'Thorncote Green & Hatch', postcode: 'SG18 9', note: 'Quiet Hamlets & Doorstep Airport Pickups' },
      { name: 'Broom & Southill', postcode: 'SG18 9 / SG17 5', note: 'Southill Rd, Jordan\'s Mill & Local Trips' },
      { name: 'Biggleswade & Sandy Rail Hubs', postcode: 'SG18 / SG19', note: '5-Min Fast Feeder Runs to Both Stations' }
    ],
    testimonials: [
      {
        quote: 'Living in Upper Caldecote means Uber never works out here. Jo\'s Rural Cars are genuinely local—called 01767 601-601 and our airport car to Heathrow arrived right on our driveway five minutes early.',
        author: 'Philip & Jane Dawson',
        route: 'Upper Caldecote SG18 → Heathrow (LHR)'
      },
      {
        quote: 'Used them for a late return from dinner in Hitchin back to Ickwell Green. Driver knew the exact cottage without even needing sat-nav directions.',
        author: 'Oliver Grant',
        route: 'Hitchin → Ickwell / Upper Caldecote'
      },
      {
        quote: 'Quick, friendly school-holiday run to Luton Airport from Lower Caldecote in an immaculate 8-seater V-Class. Worth every penny.',
        author: 'Tracey & Mark Wilkins',
        route: 'Lower Caldecote SG18 → Luton Airport'
      }
    ],
    faqs: [
      {
        q: 'Can I rely on a pre-booked early-morning taxi from Upper Caldecote or Northill?',
        a: 'Yes! Unlike app-only services that cancel in rural SG18 postcodes, Jo\'s Rural Cars confirms every pre-booked Upper Caldecote, Lower Caldecote, Northill, and Ickwell pickup directly with our local dispatchers.'
      },
      {
        q: 'Which phone number is best for Upper Caldecote and Lower Caldecote taxis?',
        a: 'Call our local 01767 601-601 landline (or 01462 667-667), message WhatsApp +44 7426 885604, or use our online route calculator at josruralcars.co.uk.'
      },
      {
        q: 'How far are Biggleswade and Sandy Railway Stations from Upper Caldecote?',
        a: 'Both Biggleswade Station and Sandy Station are only 6–10 minutes away from Upper Caldecote, with quick local feeder fares starting from £15.'
      },
      {
        q: 'How much is a fixed taxi from Upper Caldecote SG18 to Luton, Stansted, or Heathrow?',
        a: 'Fixed Saloon transfers from Upper or Lower Caldecote start from £55 to Luton (LTN), £100 to Stansted (STN), £135 to Heathrow (LHR), and £220 to Gatwick (LGW).'
      },
      {
        q: 'Do you pick up from rural pubs and venues like The Crown Northill, Shuttleworth, or The Hare & Hounds Old Warden?',
        a: 'Yes! Pre-book your evening or wedding return from Northill, Ickwell, Old Warden, Shuttleworth House, or Biggleswade restaurants so a car is waiting at your exact time.'
      },
      {
        q: 'Do you cover Thorncote Green, Hatch, Beeston, and Broom as well?',
        a: 'Yes—every village and hamlet around Upper Caldecote including Lower Caldecote, Northill, Ickwell, Thorncote Green, Hatch, Beeston, and Broom is covered 24/7.'
      }
    ]
  }
];
