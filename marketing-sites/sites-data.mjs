/**
 * Environment-matched, hyper-local, user-friendly data for Jo's Rural Cars'
 * 7 dedicated Central Bedfordshire town domains:
 *   1. www.josruralcarssandy.com          (Sandy, SG19 — Greensand Pine Ridge & Rail)
 *   2. www.josruralcarsbiggleswade.com    (Biggleswade, SG18 — Georgian Market Town & River Ivel)
 *   3. www.josruralcarsshefford.com       (Shefford, SG17 — River Flit & Countryside Crossroads)
 *   4. www.josruralcarhenlow.com          (Henlow, SG16 — Champneys Spa Estate & Village)
 *   5. www.josruralcarschicksands.com     (Chicksands, SG17 — Historic Priory, Pine Woods & Civic Hub)
 *   6. www.josruralcarsarseley.com        (Arlesey, SG15 — Fast Commuter Rail & Fairfield Parkland)
 *   7. www.josruralcarsuppercaldecote.com (Upper Caldecote, SG18 — Rural Village Green & Hedgerows)
 */

export const BRAND_CONTACT = {
  parentName: "Jo's Rural Cars",
  mainPrimaryUrl: 'https://www.josruralcars.co.uk',
  mainSecondaryUrl: 'https://www.josruralcars.com',
  landline1Display: '01767 601-601',
  landline1Href: 'tel:+441767601601',
  landline1Label: 'Biggleswade, Sandy & Upper Caldecote Line',
  landline2Display: '01462 677-677',
  landline2Href: 'tel:+441462677677',
  landline2Label: 'Shefford, Henlow, Chicksands & Arlesey Line',
  whatsappDisplay: '+44 7426 885604',
  whatsappHref: 'https://wa.me/447426885604',
  officeAddress: 'The White House, 23 Clifton Road, Shefford, SG17 5AF',
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=The+White+House%2C+23+Clifton+Road%2C+Shefford%2C+SG17+5AF%2C+UK',
  email: 'booking@josruralcar.com',
  emails: {
    booking: 'booking@josruralcar.com',
    info: 'info@josruralcar.com',
    accounts: 'accounts@josruralcar.com',
    complaint: 'complaint@josruralcar.com'
  },
  socials: {
    instagram: 'https://www.instagram.com/josruralcars?utm_source=qr&hvrq=M2QxdW55ZXV2Z3Q2',
    facebook: 'https://www.facebook.com/share/1JHS5WYEWs/',
    tiktok: 'https://www.tiktok.com/@jos.rural.cars?_r=1&_t=ZS-9BnEJ3CUkk9'
  },
  outOfAreaRatePerMile: 2.50,
  localMinimumFare: 15
};

export const FLEET_TIERS = [
  {
    id: 'sedan',
    shortName: '4 Seater',
    name: '4 Seater',
    model: 'Standard 4 Seater Car',
    passengers: 'Up to 4 Passengers',
    paxShort: '1–4 Pax',
    luggage: '2–3 Suitcases',
    image: './assets/images/car_sedan.jpg',
    multiplier: 1.0,
    perks: []
  },
  {
    id: 'estate',
    shortName: 'Estate Car',
    name: 'Estate Car',
    model: 'Standard Estate Car',
    passengers: 'Up to 4 Passengers',
    paxShort: '1–4 Pax',
    luggage: '4 Suitcases',
    image: './assets/images/car_estate.jpg',
    multiplier: 1.10,
    perks: []
  },
  {
    id: 'executive',
    shortName: '6 Seater',
    name: '6 Seater',
    model: 'Standard 6 Seater MPV',
    passengers: 'Up to 6 Passengers',
    paxShort: '1–6 Pax',
    luggage: '4–5 Suitcases',
    image: './assets/images/car_executive.jpg',
    multiplier: 1.25,
    perks: []
  },
  {
    id: 'mpv',
    shortName: '8 Seater',
    name: '8 Seater',
    model: '8 Seater Minibus / MPV',
    passengers: 'Up to 8 Passengers',
    paxShort: '5–8 Pax',
    luggage: '8 Suitcases',
    image: './assets/images/car_mpv.jpg',
    multiplier: 1.55,
    perks: []
  }
];

export const EXECUTIVE_TIERS = [
  {
    id: 'exec_sedan',
    baseId: 'sedan',
    shortName: 'Executive 4 Seater',
    name: 'Executive 4 Seater',
    passengers: 'Up to 4 Passengers',
    luggage: '2–3 Suitcases',
    image: './assets/images/car_exec_4seater.jpg',
    surcharge: 20,
    multiplier: 1.0
  },
  {
    id: 'exec_estate',
    baseId: 'estate',
    shortName: 'Executive Estate Car',
    name: 'Executive Estate Car',
    passengers: 'Up to 4 Passengers',
    luggage: '4 Suitcases',
    image: './assets/images/car_exec_terrain.jpg',
    surcharge: 20,
    multiplier: 1.10
  },
  {
    id: 'exec_6seater',
    baseId: 'executive',
    shortName: 'Executive 6 Seater',
    name: 'Executive 6 Seater',
    passengers: 'Up to 6 Passengers',
    luggage: '4–5 Suitcases',
    image: './assets/images/car_exec_6seater.jpg',
    surcharge: 20,
    multiplier: 1.25
  },
  {
    id: 'exec_mpv',
    baseId: 'mpv',
    shortName: 'Executive 8 Seater',
    name: 'Executive 8 Seater',
    passengers: 'Up to 8 Passengers',
    luggage: '8 Suitcases',
    image: './assets/images/car_exec_8seater.jpg',
    surcharge: 30,
    multiplier: 1.55
  }
];

export const SITES = [
  // =========================================================================
  // 1. SANDY — www.josruralcarssandy.com (Greensand Pine Ridge & Rail)
  // =========================================================================
  {
    folder: '01-sandy',
    slug: 'sandy-sg19',
    townName: 'Sandy',
    shortLabel: 'Sandy Taxi (SG19)',
    brandTitle: "Jo's Rural Cars Sandy",
    brandSub: 'SANDY SG19 • GREENSAND RIDGE & RAIL TAXIS',
    pageTitle: "Sandy Taxi SG19 & Airport Transfers | Jo's Rural Cars",
    metaDescription: "24/7 licensed taxi in Sandy (SG19), Beeston, Blunham, Potton & Sandy Station. Local cabs from £15.38, Luton from £66.63, Heathrow £123.00. Call 01767 601-601.",
    keywords: "Sandy taxi, taxi Sandy SG19, Sandy railway station taxi, Beeston taxi, Blunham taxi, Moggerhanger taxi, Potton taxi, Sandy to Luton airport taxi, Sandy to Heathrow taxi, Sandy to Stansted taxi, RSPB The Lodge taxi, Jo's Rural Cars Sandy, 01767 601-601",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Sandy, Central Bedfordshire, SG19, United Kingdom',
    geoLat: '52.1292',
    geoLng: '-0.2966',
    heroImage: './assets/images/env_sandy.jpg',
    heroImageAlt: "Local taxi car along Sandy's sunlit Greensand Ridge pine woods in Bedfordshire",
    environment: {
      settingLabel: 'Greensand Pine Ridge • RSPB Heathland • East Coast Rail',
      welcomeNote: 'Friendly local private hire serving Sandy Town, Sandy Station, Beeston, Blunham & Potton — designed for effortless 1-tap booking on mobile or by phone.',
      primaryPhone: { display: '01767 601-601', href: 'tel:+441767601601', tag: 'Native 01767 Sandy Line' },
      secondaryPhone: { display: '01462 677-677', href: 'tel:+441462677677', tag: 'Bedfordshire Regional Line' },
      localFacts: [
        { icon: '🌲', label: 'Local Setting', value: 'Greensand Ridge & RSPB Lodge' },
        { icon: '🚆', label: 'Rail Gateway', value: 'Sandy Station (45m King\'s Cross)' },
        { icon: '🛣️', label: 'Key Road Link', value: 'Direct A1 Great North Road' },
        { icon: '✈️', label: 'Luton Airport', value: '30–40 min • Fixed £66.63' }
      ],
      quickChips: [
        { icon: '🛍️', label: 'Biggleswade £15.38', routeIndex: 0 },
        { icon: '🏡', label: 'Potton / Blunham £15.38', routeIndex: 1 },
        { icon: '🏥', label: 'Bedford Hospital £22.55', routeIndex: 3 },
        { icon: '✈️', label: 'Luton Airport £66.63', routeIndex: 4 },
        { icon: '✈️', label: 'Heathrow £123.00', routeIndex: 7 }
      ]
    },
    theme: {
      primary: '#143326',
      primaryLight: '#1E4D3A',
      surface: '#FAF7F0',
      surfaceTint: '#F0EBE0',
      accent: '#D99B26',
      accentText: '#10241B',
      highlight: '#1B5E42',
      heroOverlay: 'linear-gradient(108deg, rgba(14, 37, 27, 0.90) 0%, rgba(20, 51, 38, 0.78) 52%, rgba(20, 51, 38, 0.42) 100%)'
    },
    heroBadge: 'Sandy SG19 • Sandy Station, RSPB Lodge, Beeston & Blunham',
    heroHeading: 'Friendly 24/7 Local Taxis & Airport Cars in Sandy',
    heroSubtitle: 'Step straight from Sandy Railway Station, RSPB The Lodge, Beeston, Blunham, Moggerhanger, or Potton into a warm, licensed vehicle. Clear upfront prices from £15.38 locally and fixed fares to every UK airport.',
    heroMetrics: [
      { value: 'SG19', label: 'Sandy & Village Base' },
      { value: '£15.38', label: 'Local Sandy Rides' },
      { value: '£66.63', label: 'Sandy → Luton (LTN)' },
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
        text: 'Direct door-to-terminal 4-seaters, Estate cars, 6-seaters, and 8-seater MPVs from Sandy to Luton (£66.63), Stansted (£112.75), Heathrow (£123.00), Gatwick (£164.00), and Manchester (£256.25) with flight monitoring included.'
      },
      {
        icon: '📞',
        title: 'Instant Local 01767 Landline Dispatch',
        text: 'Speak directly with our local Bedfordshire dispatchers on 01767 601-601 (or 01462 677-677) or check exact start-to-end mileage online at josruralcars.co.uk before confirming.'
      }
    ],
    routesTitle: 'Popular Sandy (SG19) Local & Airport Fixed Fares',
    routesSubtitle: 'Tap any route below to book online immediately, or switch between Local Rides and Airport Transfers.',
    routes: [
      { type: 'local', from: 'Sandy Town / Station (SG19)', to: 'Biggleswade Market Square / Retail Park (SG18)', miles: 4, duration: '8–12 min', fare: 15 },
      { type: 'local', from: 'Sandy (SG19)', to: 'Potton / Blunham / Moggerhanger', miles: 4, duration: '8–11 min', fare: 15 },
      { type: 'local', from: 'Sandy (SG19)', to: 'Upper Caldecote / Ickwell / Northill', miles: 4, duration: '9–12 min', fare: 15 },
      { type: 'local', from: 'Sandy (SG19)', to: 'Bedford Hospital & Midland Station (MK40)', miles: 9, duration: '16–22 min', fare: 22 },
      { type: 'airport', from: 'Sandy / Beeston (SG19)', to: 'London Luton Airport (LTN)', miles: 21, duration: '30–40 min', fare: 65, fares: { sedan: 65, estate: 70, executive: 85, mpv: 110 } },
      { type: 'local', from: 'Sandy / Potton (SG19)', to: 'Cambridge City & Addenbrooke\'s (CB2)', miles: 20, duration: '28–38 min', fare: 52 },
      { type: 'airport', from: 'Sandy (SG19)', to: 'London Stansted Airport (STN)', miles: 40, duration: '50–60 min', fare: 110, fares: { sedan: 110, estate: 120, executive: 130, mpv: 160 } },
      { type: 'airport', from: 'Sandy (SG19)', to: 'London Heathrow Airport (LHR)', miles: 54, duration: '65–80 min', fare: 120, fares: { sedan: 120, estate: 125, executive: 145, mpv: 170 } },
      { type: 'airport', from: 'Sandy (SG19)', to: 'London City Airport (LCY)', miles: 58, duration: '75–90 min', fare: 145, fares: { sedan: 145, estate: 160, executive: 185, mpv: 230 } }
    ],
    areasTitle: 'Sandy Neighbourhoods & Surrounding SG19 Villages Served',
    areasSubtitle: 'Local private hire and executive airport pickups across every Sandy street and neighbouring village.',
    areas: [
      { name: 'Sandy Town & Market Square', postcode: 'SG19 1', note: 'High Street, Sandye Place & Medical Centre' },
      { name: 'Sandy Railway Station', postcode: 'SG19 1AW', note: 'East Coast Main Line Commuter Pickups' },
      { name: 'Beeston & Seddington', postcode: 'SG19 1', note: 'A1 Corridor, Beeston Green & Residential' },
      { name: 'Girtford & Tempsford', postcode: 'SG19 1 / SG19 2', note: 'Girtford Bridge, A1 North & Millennium Park' },
      { name: 'Blunham & Moggerhanger', postcode: 'MK44 3', note: 'Moggerhanger Park, Hospice & Village Rides' },
      { name: 'Potton, Sutton & Everton', postcode: 'SG19 2', note: 'Market Square, Deepdale & Gamlingay Links' },
      { name: 'RSPB The Lodge & Everton Rd', postcode: 'SG19 2DL', note: 'Visitor Reserve & Rural Estate Transfers' },
      { name: 'St Neots & Great Barford', postcode: 'PE19 / MK44', note: 'A1 Northbound & River Great Ouse Corridor' }
    ],
    testimonials: [
      {
        quote: 'Direct pre-booked pickups at Sandy Railway Station (SG19 1AW) for early morning and late-evening Great Northern services into Beeston, Girtford, and surrounding villages on 01767 601-601.',
        author: 'Sandy Station Rail Pickups',
        route: 'Sandy Railway Station → Beeston & SG19'
      },
      {
        quote: 'Fixed inclusive £66.63 4-seater fares from Sandy and RSPB The Lodge to London Luton Airport (LTN), with up to 45 minutes of airport waiting included and no extra drop-off fees.',
        author: 'Fixed Sandy Airport Transfers',
        route: 'Sandy SG19 → Luton Airport (LTN)'
      },
      {
        quote: 'Spacious 6-seater and 8-seater cars available for family holidays and group travel from Blunham, Moggerhanger, and Potton direct to Heathrow, Gatwick, Stansted, and London City.',
        author: 'Group & Family Airport Runs',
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
        a: 'Fixed Saloon fares from Sandy start from £66.63 to London Luton Airport (LTN), £112.75 to Stansted (STN), £123.00 to Heathrow (LHR), and £164.00 to Gatwick (LGW)—all inclusive of airport drop-off fees.'
      },
      {
        q: 'Do you cover villages around Sandy such as Beeston, Blunham, Moggerhanger, Tempsford, and Potton?',
        a: 'Yes! We operate across all SG19 and neighbouring MK44 villages including Beeston, Seddington, Girtford, Blunham, Moggerhanger, Tempsford, Everton, Potton, and Gamlingay with local fares starting at £15.38.'
      },
      {
        q: 'Can I book a Sandy taxi to Bedford Hospital or Addenbrooke\'s Cambridge?',
        a: 'Yes. We regularly carry passengers from Sandy to Bedford Hospital South Wing, Lister Hospital Stevenage, and Addenbrooke\'s Hospital Cambridge with return pickup waiting options.'
      },
      {
        q: 'Do you have 8-seater minibuses or estate cars available in Sandy?',
        a: 'Yes. We offer 4-seater cars, Estate cars for extra luggage, 6-seaters, and 8-seaters for group airport runs and family travel.'
      }
    ]
  },

  // =========================================================================
  // 2. BIGGLESWADE — www.josruralcarsbiggleswade.com (Georgian Market Town)
  // =========================================================================
  {
    folder: '02-biggleswade',
    slug: 'biggleswade-sg18',
    townName: 'Biggleswade',
    shortLabel: 'Biggleswade Taxi (SG18)',
    brandTitle: "Jo's Rural Cars Biggleswade",
    brandSub: 'BIGGLESWADE SG18 • MARKET SQUARE & AIRPORTS',
    pageTitle: "Biggleswade Taxi SG18 & Airport Cars | Jo's Rural Cars",
    metaDescription: "Biggleswade (SG18) local taxis & airport transfers covering Market Square, Kings Reach, A1 Retail Park, Station & Shuttleworth. Call 01767 601-601.",
    keywords: "Biggleswade taxi, taxi Biggleswade SG18, Biggleswade station taxi, Kings Reach Biggleswade taxi, A1 Retail Park taxi, Shuttleworth taxi, Langford taxi, Biggleswade to Luton airport, Biggleswade to Heathrow taxi, Biggleswade cabs 01767, Jo's Rural Cars Biggleswade",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Biggleswade, Central Bedfordshire, SG18, United Kingdom',
    geoLat: '52.0853',
    geoLng: '-0.2654',
    heroImage: './assets/images/env_biggleswade.jpg',
    heroImageAlt: "Local taxi car in Biggleswade's sunlit Georgian market town square",
    environment: {
      settingLabel: 'Georgian Market Square • River Ivel • Shuttleworth Heritage',
      welcomeNote: 'Our Central Bedfordshire home base — serving Biggleswade Market Square, Kings Reach, A1 Retail Park, Station & Shuttleworth with clear fixed fares.',
      primaryPhone: { display: '01767 601-601', href: 'tel:+441767601601', tag: 'Native 01767 Biggleswade Line' },
      secondaryPhone: { display: '01462 677-677', href: 'tel:+441462677677', tag: 'Secondary Local Line' },
      localFacts: [
        { icon: '🏛️', label: 'Town Centre', value: 'Market Square & Kings Reach' },
        { icon: '🚆', label: 'Main Station', value: 'Biggleswade (Great Northern)' },
        { icon: '🛩️', label: 'Local Landmark', value: 'Shuttleworth & Jordan\'s Mill' },
        { icon: '✈️', label: 'Airport Hub', value: 'Luton £61.50 • Heathrow £123.00' }
      ],
      quickChips: [
        { icon: '📍', label: 'Sandy / Caldecote £15.38', routeIndex: 0 },
        { icon: '🛩️', label: 'Shuttleworth £15.38', routeIndex: 1 },
        { icon: '✈️', label: 'Luton Airport £61.50', routeIndex: 3 },
        { icon: '✈️', label: 'Stansted £112.75', routeIndex: 4 },
        { icon: '✈️', label: 'Heathrow £123.00', routeIndex: 5 }
      ]
    },
    theme: {
      primary: '#132644',
      primaryLight: '#1E3A66',
      surface: '#FBF9F5',
      surfaceTint: '#F1ECE2',
      accent: '#C8922D',
      accentText: '#0E1B30',
      highlight: '#1D4ED8',
      heroOverlay: 'linear-gradient(108deg, rgba(14, 28, 52, 0.90) 0%, rgba(22, 43, 76, 0.78) 52%, rgba(22, 43, 76, 0.42) 100%)'
    },
    heroBadge: 'Biggleswade SG18 Home Base • Market Square, Kings Reach & A1 Retail Park',
    heroHeading: 'Biggleswade\'s Friendly 24/7 Local Taxi & Airport Service',
    heroSubtitle: 'Headquartered right in Biggleswade (SG18) with our local 01767 601-601 desk. Fast, courteous pickups for Market Square, Kings Reach, A1 Retail Park, Biggleswade Station, Stratton Business Park & Shuttleworth.',
    heroMetrics: [
      { value: '01767', label: 'Native Biggleswade Line' },
      { value: '£15.38', label: 'Local SG18 Minimum' },
      { value: '£61.50', label: 'Biggleswade → Luton' },
      { value: '5000+', label: 'Transfers Completed' }
    ],
    defaultPickup: 'Biggleswade Market Square, SG18',
    defaultDropoff: 'London Heathrow Terminal 5 (LHR)',
    corridorIntroTitle: 'Biggleswade\'s Trusted Local Private Hire & Chauffeur Team',
    corridorIntroText: 'From quick shopping runs to A1 Retail Park and school/commuter trips from Kings Reach to fixed-price airport transfers straight down the A1(M), Jo\'s Rural Cars Biggleswade delivers licensed Central Bedfordshire drivers, spotless vehicles, and guaranteed prices before you step aboard.',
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
        text: 'Luton (£61.50), Stansted (£112.75), Heathrow (£123.00), Gatwick (£164.00), and Manchester (£256.25)—every quote includes terminal drop-off charges, live flight monitoring, and 45 mins airport waiting time (waiting charges apply after 45 mins).'
      }
    ],
    routesTitle: 'Popular Biggleswade (SG18) Local & Airport Fares',
    routesSubtitle: 'Guaranteed fixed Saloon prices starting from Biggleswade Market Square, Station, or Kings Reach.',
    routes: [
      { type: 'local', from: 'Biggleswade (SG18)', to: 'Sandy / Upper Caldecote / Langford', miles: 4, duration: '8–12 min', fare: 15 },
      { type: 'local', from: 'Biggleswade (SG18)', to: 'Shuttleworth / Old Warden / Potton', miles: 4, duration: '9–13 min', fare: 15 },
      { type: 'local', from: 'Biggleswade (SG18)', to: 'Shefford / Henlow / Arlesey Station', miles: 6, duration: '12–16 min', fare: 18 },
      { type: 'airport', from: 'Biggleswade (SG18)', to: 'London Luton Airport (LTN)', miles: 19, duration: '28–38 min', fare: 60, fares: { sedan: 60, estate: 65, executive: 85, mpv: 90 } },
      { type: 'airport', from: 'Biggleswade (SG18)', to: 'London Stansted Airport (STN)', miles: 38, duration: '48–58 min', fare: 110, fares: { sedan: 110, estate: 120, executive: 130, mpv: 160 } },
      { type: 'airport', from: 'Biggleswade (SG18)', to: 'London Heathrow Airport (LHR)', miles: 52, duration: '65–80 min', fare: 120, fares: { sedan: 120, estate: 125, executive: 145, mpv: 170 } },
      { type: 'airport', from: 'Biggleswade (SG18)', to: 'London Gatwick Airport (LGW)', miles: 86, duration: '95–115 min', fare: 160, fares: { sedan: 160, estate: 165, executive: 190, mpv: 230 } },
      { type: 'airport', from: 'Biggleswade (SG18)', to: 'London City Airport (LCY)', miles: 56, duration: '70–85 min', fare: 145, fares: { sedan: 145, estate: 160, executive: 185, mpv: 230 } },
      { type: 'airport', from: 'Biggleswade (SG18)', to: 'Manchester Airport (MAN)', miles: 155, duration: '2h 45m', fare: 250, fares: { sedan: 250, estate: 265, executive: 285, mpv: 310 } }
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
        quote: 'Fixed inclusive business and leisure airport transfers from Kings Reach, Market Square, and Biggleswade SG18 directly to Heathrow, Stansted, Gatwick, Luton, and London City Airport.',
        author: 'Biggleswade Airport Dispatch',
        route: 'Kings Reach Biggleswade → Heathrow T5'
      },
      {
        quote: 'Pre-booked 4-seater, Estate, 6-seater, and 8-seater cars for guests travelling between Biggleswade hotels, Shuttleworth House, and local venues with transparent upfront pricing.',
        author: 'Events & Shuttleworth Transfers',
        route: 'Biggleswade SG18 ↔ Shuttleworth House'
      },
      {
        quote: '24/7 direct booking line on 01767 601-601 for late-night Biggleswade Station collections and local runs to Langford, Sutton, and all surrounding SG18 villages.',
        author: '24/7 Local Station Taxi',
        route: 'Biggleswade Station → Langford SG18'
      }
    ],
    faqs: [
      {
        q: 'What is the direct local phone number for a taxi in Biggleswade?',
        a: 'Call our native Biggleswade landline on 01767 601-601 anytime 24/7, or call 01462 677-677. You can also calculate exact per-mile fares and book online instantly at josruralcars.co.uk.'
      },
      {
        q: 'Do you cover Kings Reach, A1 Retail Park, and Stratton Business Park in Biggleswade?',
        a: 'Yes! All parts of Biggleswade—including Kings Reach, A1 Retail Park, Stratton Business Park, Shortmead Street, and Langford—are within minutes of our local drivers.'
      },
      {
        q: 'How much is a fixed taxi from Biggleswade SG18 to Heathrow, Luton, or Stansted?',
        a: 'Fixed 4-Seater airport transfers from Biggleswade start at £61.50 for Luton (LTN), £112.75 for Stansted (STN), £123.00 for Heathrow (LHR), £164.00 for Gatwick (LGW), and £256.25 for Manchester (MAN).'
      },
      {
        q: 'Can I pre-book wedding or airshow taxis to Shuttleworth House & Old Warden?',
        a: 'Yes. We provide reliable pre-booked saloons and 8-seater MPVs for Shuttleworth airshows, private weddings, and functions at The Swiss Garden and Jordan\'s Mill.'
      },
      {
        q: 'Are your Biggleswade drivers licensed by Central Bedfordshire Council?',
        a: 'Yes. Every driver is fully vetted, DBS-checked, insured, and licensed for private hire, with clean modern 4-seaters, Estate cars, 6-seaters, and 8-seaters.'
      },
      {
        q: 'Can I pay by card, Apple Pay, or corporate account in Biggleswade?',
        a: 'Yes—pay securely online via Stripe/Apple Pay when booking at josruralcars.co.uk, or pay your driver by card or cash with instant email receipts.'
      }
    ]
  },

  // =========================================================================
  // 3. SHEFFORD — www.josruralcarsshefford.com (River Flit & Meadow Town)
  // =========================================================================
  {
    folder: '03-shefford',
    slug: 'shefford-sg17',
    townName: 'Shefford',
    shortLabel: 'Shefford Taxi (SG17)',
    brandTitle: "Jo's Rural Cars Shefford",
    brandSub: 'SHEFFORD SG17 • RIVER FLIT & LOCAL TAXIS',
    pageTitle: "Shefford Taxi SG17 & Luton Airport Cars | Jo's Rural Cars",
    metaDescription: "Reliable 24/7 taxi in Shefford (SG17), Campton, Clifton, Meppershall & Southill. Fast Luton Airport runs from £56.38 & rail station links. Call 01462 677-677.",
    keywords: "Shefford taxi, taxi Shefford SG17, Shefford to Luton airport taxi, Campton taxi, Clifton Bedfordshire taxi, Meppershall taxi, Southill taxi, Shefford to Arlesey station taxi, Shefford to Heathrow taxi, Jo's Rural Cars Shefford, 01462 677-677",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Shefford, Central Bedfordshire, SG17, United Kingdom',
    geoLat: '52.0378',
    geoLng: '-0.3340',
    heroImage: './assets/images/env_shefford.jpg',
    heroImageAlt: "Local taxi car beside Shefford's sunlit riverside bridge and meadows",
    environment: {
      settingLabel: 'River Flit Bridges • Historic High Street • Rolling SG17 Meadows',
      welcomeNote: 'Door-to-door village & town taxis bridging Shefford, Campton, Clifton, Meppershall & Southill directly to Arlesey/Flitwick trains and Luton Airport.',
      primaryPhone: { display: '01462 677-677', href: 'tel:+441462677677', tag: 'Shefford Local Dispatch' },
      secondaryPhone: { display: '01767 601-601', href: 'tel:+441767601601', tag: 'Central Beds Backup Line' },
      localFacts: [
        { icon: '🌉', label: 'Town Setting', value: 'River Flit & Cozy High Street' },
        { icon: '🚆', label: 'Rail Feeders', value: 'Arlesey (10m) & Flitwick (14m)' },
        { icon: '🛣️', label: 'Key Crossroads', value: 'A507 & A600 Direct Routes' },
        { icon: '✈️', label: 'Luton Airport', value: 'Only 25 min • Fixed £56.38' }
      ],
      quickChips: [
        { icon: '🏡', label: 'Campton / Clifton £15.38', routeIndex: 0 },
        { icon: '🚆', label: 'Arlesey Station £15.38', routeIndex: 1 },
        { icon: '🚆', label: 'Hitchin / Flitwick £20.50', routeIndex: 3 },
        { icon: '✈️', label: 'Luton Airport £56.38', routeIndex: 4 },
        { icon: '✈️', label: 'Heathrow £123.00', routeIndex: 6 }
      ]
    },
    theme: {
      primary: '#133840',
      primaryLight: '#1D525E',
      surface: '#F4F8F7',
      surfaceTint: '#E6F0EE',
      accent: '#C98338',
      accentText: '#FFFFFF',
      highlight: '#0F6674',
      heroOverlay: 'linear-gradient(108deg, rgba(13, 42, 48, 0.90) 0%, rgba(19, 56, 64, 0.78) 52%, rgba(19, 56, 64, 0.40) 100%)'
    },
    heroBadge: 'Shefford SG17 • High Street, Campton, Clifton, Meppershall & A507',
    heroHeading: 'Welcoming Local Taxis & Airport Cars for Shefford',
    heroSubtitle: 'Smooth, reliable pickups across Shefford High Street, Campton, Clifton, Meppershall, Stanford, Southill & Haynes. Reach Arlesey or Flitwick train stations in minutes and London Luton Airport from £56.38 fixed.',
    heroMetrics: [
      { value: 'SG17', label: 'Shefford & Villages' },
      { value: '£56.38', label: 'Shefford → Luton (LTN)' },
      { value: '£15.38', label: 'Station & Local Rides' },
      { value: '24/7', label: '01462 677-677 Line' }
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
        title: 'Only 25 Minutes to London Luton Airport (£56.38)',
        text: 'Direct A507/A6 and Clophill/Silsoe routing from Shefford to Luton Airport (LTN) from just £56.38 fixed—faster and more convenient than airport car parks.'
      },
      {
        icon: '🏘️',
        title: 'Campton, Clifton, Meppershall & Southill Villages',
        text: 'Full coverage for rural SG17 villages including Stanford, Broom, Haynes, Deadman\'s Cross, Ireland, and Upper Stondon—for evenings out, village weddings, and appointments.'
      },
      {
        icon: '📞',
        title: 'Two Direct Local Landlines — Zero Call Centres',
        text: 'Ring 01462 677-677 or 01767 601-601 anytime to speak to local dispatch, or get an instant per-mile map quote online at josruralcars.co.uk.'
      }
    ],
    routesTitle: 'Shefford (SG17) Local, Station & Airport Fixed Fares',
    routesSubtitle: 'Fixed Saloon starting rates from Shefford with Executive, Estate, and 8-Seater MPV options.',
    routes: [
      { type: 'local', from: 'Shefford High Street (SG17)', to: 'Chicksands / Campton / Clifton / Meppershall', miles: 3, duration: '6–10 min', fare: 15 },
      { type: 'local', from: 'Shefford (SG17)', to: 'Arlesey Railway Station (SG15)', miles: 5, duration: '10–14 min', fare: 15 },
      { type: 'local', from: 'Shefford (SG17)', to: 'Biggleswade Town & Station (SG18)', miles: 6, duration: '12–16 min', fare: 18 },
      { type: 'local', from: 'Shefford (SG17)', to: 'Hitchin Town / Flitwick Station', miles: 7, duration: '14–18 min', fare: 20 },
      { type: 'airport', from: 'Shefford / Campton (SG17)', to: 'London Luton Airport (LTN)', miles: 15, duration: '24–32 min', fare: 55, fares: { sedan: 55, estate: 60, executive: 75, mpv: 90 } },
      { type: 'airport', from: 'Shefford (SG17)', to: 'London Stansted Airport (STN)', miles: 36, duration: '45–55 min', fare: 110, fares: { sedan: 110, estate: 120, executive: 130, mpv: 160 } },
      { type: 'airport', from: 'Shefford (SG17)', to: 'London Heathrow Airport (LHR)', miles: 51, duration: '62–78 min', fare: 120, fares: { sedan: 120, estate: 125, executive: 145, mpv: 170 } },
      { type: 'airport', from: 'Shefford (SG17)', to: 'London Gatwick Airport (LGW)', miles: 84, duration: '95–115 min', fare: 160, fares: { sedan: 160, estate: 165, executive: 190, mpv: 230 } },
      { type: 'airport', from: 'Shefford (SG17)', to: 'London City Airport (LCY)', miles: 55, duration: '70–85 min', fare: 145, fares: { sedan: 145, estate: 160, executive: 185, mpv: 230 } }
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
        quote: 'Fixed £56.38 inclusive Luton Airport transfers from Shefford, Campton, and Clifton via direct local routes with flight monitoring and 45 minutes of free airport waiting.',
        author: 'Shefford to Luton Airport',
        route: 'Campton / Shefford → Luton Airport (LTN)'
      },
      {
        quote: 'Pre-booked evening and commuter rail collections linking Meppershall, Clifton, and Shefford High Street directly with Arlesey and Flitwick Stations.',
        author: 'Station & Commuter Connections',
        route: 'Meppershall SG17 ↔ Arlesey Station'
      },
      {
        quote: 'Standard and Executive class cars available for wedding guests and private hire bookings around Southill Park, Haynes, and Shefford with SumUp online payment links.',
        author: 'Southill Park & Local Hire',
        route: 'Shefford SG17 → Southill Park'
      }
    ],
    faqs: [
      {
        q: 'Which taxi number serves Shefford, Campton, Clifton, and Meppershall (SG17)?',
        a: 'Call our local dispatch lines on 01462 677-677 or 01767 601-601, message WhatsApp +44 7426 885604, or book online with live map mileage at josruralcars.co.uk.'
      },
      {
        q: 'How much is a fixed taxi from Shefford SG17 to London Luton Airport?',
        a: 'Fixed Saloon transfers from Shefford, Campton, Clifton, or Meppershall to Luton Airport (LTN) start from £56.38 all-inclusive—covering airport drop-off access and real-time flight tracking.'
      },
      {
        q: 'Can you take me from Shefford to Arlesey, Biggleswade, or Flitwick train stations?',
        a: 'Yes! Because Shefford is between three major rail lines, we run quick daily commuter transfers to Arlesey Station (10–14 min, from £15.38), Biggleswade Station (from £18.45), and Flitwick Thameslink (from £20.50).'
      },
      {
        q: 'Do you cover Haynes Park, Southill Park, and village pubs for evening return bookings?',
        a: 'Yes. Pre-book your outward and late-evening return pickups from Haynes Park, Southill Park, The White Hart, or Hitchin restaurants so your car is guaranteed when you are ready to leave.'
      },
      {
        q: 'What vehicles can I book in Shefford for family holidays?',
        a: 'We offer 4 Seater cars (up to 4 passengers), Estate Cars (4 passengers + extra luggage), 6 Seaters (up to 6 passengers), and 8 Seaters carrying up to 8 passengers and 8 suitcases.'
      },
      {
        q: 'How are journeys from Shefford to London or other UK cities calculated?',
        a: 'Out-of-area trips are transparently calculated at £2.50 per mile on our interactive map calculator at josruralcars.co.uk so you see your exact fixed price before booking.'
      }
    ]
  },

  // =========================================================================
  // 4. HENLOW — www.josruralcarhenlow.com (Champneys Spa Estate & Village)
  // =========================================================================
  {
    folder: '04-henlow',
    slug: 'henlow-sg16',
    townName: 'Henlow',
    shortLabel: 'Henlow Taxi (SG16)',
    brandTitle: "Jo's Rural Cars Henlow",
    brandSub: 'HENLOW SG16 • CHAMPNEYS SPA & ESTATE CARS',
    pageTitle: "Henlow Taxi SG16, Henlow Camp & Champneys | Jo's Rural Cars",
    metaDescription: "24/7 taxis in Henlow, Henlow Camp, Champneys Health Spa & Lower Stondon (SG16). Arlesey Station in 5 min, Luton from £56.38, Heathrow £123.00. Call 01462 677-677.",
    keywords: "Henlow taxi, taxi Henlow SG16, Henlow Camp taxi, Champneys Henlow taxi, Lower Stondon taxi, Shillington taxi, Henlow to Arlesey station taxi, Henlow to Luton airport, Henlow to Heathrow chauffeur, Henlow to Hitchin taxi, Jo's Rural Cars Henlow, 01462 677-677",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Henlow, Central Bedfordshire, SG16, United Kingdom',
    geoLat: '52.0320',
    geoLng: '-0.2810',
    heroImage: './assets/images/env_henlow.jpg',
    heroImageAlt: "Private hire car arriving at a stately Georgian country spa manor in Henlow",
    environment: {
      settingLabel: 'Champneys Stately Spa Gardens • Henlow Village • RAF Heritage',
      welcomeNote: 'Boutique five-star hospitality for Champneys Henlow guests alongside warm, dependable everyday cabs for Henlow Village, Henlow Camp & Lower Stondon.',
      primaryPhone: { display: '01462 677-677', href: 'tel:+441462677677', tag: 'Native 01462 Henlow Line' },
      secondaryPhone: { display: '01767 601-601', href: 'tel:+441767601601', tag: 'Bedfordshire 24/7 Desk' },
      localFacts: [
        { icon: '✨', label: 'Spa Resort', value: 'Champneys Henlow Specialists' },
        { icon: '🚆', label: 'Nearest Rail', value: 'Arlesey Station (5–9 min)' },
        { icon: '🍽️', label: 'Nearby Dining', value: 'Hitchin Town (10–15 min)' },
        { icon: '✈️', label: 'Airport Runs', value: 'Luton £56.38 • Stansted £112.75' }
      ],
      quickChips: [
        { icon: '🚆', label: 'Arlesey Station £15.38', routeIndex: 0 },
        { icon: '✨', label: 'Champneys Spa £15.38', routeIndex: 1 },
        { icon: '🍽️', label: 'Hitchin Town £16.40', routeIndex: 2 },
        { icon: '✈️', label: 'Luton Airport £56.38', routeIndex: 4 },
        { icon: '✈️', label: 'Heathrow £123.00', routeIndex: 6 }
      ]
    },
    theme: {
      primary: '#1E2E29',
      primaryLight: '#2E453E',
      surface: '#FBF9F6',
      surfaceTint: '#F2ECE4',
      accent: '#C6A054',
      accentText: '#14211D',
      highlight: '#7A5C28',
      heroOverlay: 'linear-gradient(108deg, rgba(22, 34, 30, 0.90) 0%, rgba(30, 46, 41, 0.76) 52%, rgba(30, 46, 41, 0.38) 100%)'
    },
    heroBadge: 'Henlow SG16 • Champneys Health Spa, Henlow Camp & Lower Stondon',
    heroHeading: 'Serene Spa Chauffeurs & 24/7 Local Taxis in Henlow',
    heroSubtitle: 'Whether you are arriving for a luxury spa break at Champneys Henlow, catching the train from Henlow Camp to Arlesey Station in 5 minutes, or travelling from Lower Stondon to Luton & Heathrow, enjoy calm, punctual local care.',
    heroMetrics: [
      { value: 'SG16', label: 'Henlow & Stondon Base' },
      { value: '5 Min', label: 'Henlow ↔ Arlesey Rail' },
      { value: 'VIP', label: 'Champneys Spa Cars' },
      { value: '01462', label: '677-677 Local Line' }
    ],
    defaultPickup: 'Henlow & Henlow Camp, SG16',
    defaultDropoff: 'London Luton Airport (LTN)',
    corridorIntroTitle: 'Executive Hospitality & Everyday Local Taxis for Henlow SG16',
    corridorIntroText: 'From five-star spa guests arriving at Champneys Henlow from Heathrow or Arlesey Station to Henlow Camp residents, Lower Stondon commuters, and families heading off to Luton or Stansted, Jo\'s Rural Cars Henlow delivers prompt, polished SG16 service round the clock.',
    localHighlights: [
      {
        icon: '✨',
        title: 'Champneys Henlow Health Spa Chauffeur Transfers',
        text: 'Comfortable 4-seater, 6-seater, and 8-seater cars for spa-day groups and weekend guests travelling between Champneys Henlow, Arlesey/Hitchin stations, Central London, and Heathrow.'
      },
      {
        icon: '🚆',
        title: '5-Minute Transfers to Arlesey & Hitchin Stations',
        text: 'Swift door-to-platform runs from Henlow High Street, Henlow Camp, and Lower Stondon straight to Arlesey Railway Station (from £15.38) and Hitchin Station (from £16.40).'
      },
      {
        icon: '🏘️',
        title: 'Henlow Camp, Lower Stondon & Shillington',
        text: 'Full local coverage across Henlow Camp, Mount Pleasant Golf Club, Lower Stondon, Upper Stondon, Shillington, Langford, and Clifton—daytime appointments or late-night returns.'
      },
      {
        icon: '✈️',
        title: 'Fixed Fares to Luton (£56.38), Stansted (£112.75) & Heathrow (£123.00)',
        text: 'All London airports covered on transparent fixed tariffs with terminal drop-off charges, live flight monitoring, and 45 minutes airport waiting time (waiting charges apply after 45 mins).'
      }
    ],
    routesTitle: 'Henlow (SG16), Champneys & Lower Stondon Fixed Fares',
    routesSubtitle: 'All-inclusive Saloon prices from Henlow Village, Henlow Camp, or Champneys Henlow.',
    routes: [
      { type: 'local', from: 'Henlow / Henlow Camp (SG16)', to: 'Arlesey Railway Station (SG15)', miles: 3, duration: '5–9 min', fare: 15 },
      { type: 'local', from: 'Henlow / Lower Stondon (SG16)', to: 'Champneys Henlow / Clifton / Langford', miles: 3, duration: '6–10 min', fare: 15 },
      { type: 'local', from: 'Henlow / Lower Stondon (SG16)', to: 'Hitchin Town & Station (SG4–SG5)', miles: 5, duration: '10–15 min', fare: 16 },
      { type: 'local', from: 'Henlow (SG16)', to: 'Shefford / Biggleswade (SG17–SG18)', miles: 5, duration: '10–14 min', fare: 16 },
      { type: 'airport', from: 'Henlow / Lower Stondon (SG16)', to: 'London Luton Airport (LTN)', miles: 14, duration: '22–30 min', fare: 55, fares: { sedan: 55, estate: 60, executive: 75, mpv: 90 } },
      { type: 'airport', from: 'Henlow / Henlow Camp (SG16)', to: 'London Stansted Airport (STN)', miles: 35, duration: '44–54 min', fare: 110, fares: { sedan: 110, estate: 120, executive: 130, mpv: 160 } },
      { type: 'airport', from: 'Henlow / Champneys (SG16)', to: 'London Heathrow Airport (LHR)', miles: 50, duration: '62–78 min', fare: 120, fares: { sedan: 120, estate: 125, executive: 145, mpv: 170 } },
      { type: 'airport', from: 'Henlow (SG16)', to: 'London City Airport (LCY)', miles: 54, duration: '68–82 min', fare: 145, fares: { sedan: 145, estate: 160, executive: 185, mpv: 230 } },
      { type: 'local', from: 'Champneys Henlow (SG16)', to: 'Central London / Mayfair (W1)', miles: 44, duration: '65–85 min', fare: 130 }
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
        quote: 'Dedicated local transfers for Champneys Henlow Health Spa (SG16 6DB) in 4-seater, Estate, 6-seater, and 8-seater cars connecting Hitchin Station, Arlesey Station, and London airports.',
        author: 'Champneys Henlow Transfers',
        route: 'Champneys Henlow SG16 → Heathrow (LHR)'
      },
      {
        quote: 'Direct 24/7 bookings on 01462 677-677 for daily commuter pickups between Henlow Camp, Henlow Village, and Arlesey or Hitchin railway stations.',
        author: 'Henlow Camp Commuter Taxis',
        route: 'Henlow Camp SG16 → Arlesey Station'
      },
      {
        quote: 'Fixed £112.75 inclusive Stansted Airport transfers from Lower Stondon and Henlow with Estate and Executive options for extra luggage.',
        author: 'Lower Stondon Airport Runs',
        route: 'Lower Stondon SG16 → Stansted Airport'
      }
    ],
    faqs: [
      {
        q: 'Do you provide transfers to and from Champneys Henlow Health Spa?',
        a: 'Yes! We are the local specialists for Champneys Henlow (SG16 6DB), offering 4-seater, Estate, 6-seater, and 8-seater cars from Arlesey Station, Hitchin Station, Central London, Luton, and Heathrow.'
      },
      {
        q: 'What phone number should I call for a taxi in Henlow or Lower Stondon?',
        a: 'Call our local 01462 677-677 dispatch line (or 01767 601-601) 24 hours a day, message WhatsApp +44 7426 885604, or pre-book online at josruralcars.co.uk.'
      },
      {
        q: 'How quickly can a taxi get from Henlow or Henlow Camp to Arlesey Railway Station?',
        a: 'Arlesey Station is only 5–9 minutes from Henlow Village and Henlow Camp, with local fixed fares starting at £15.38.'
      },
      {
        q: 'How much is a fixed taxi from Henlow SG16 to Luton, Stansted, or Heathrow?',
        a: 'Fixed Saloon quotes from Henlow or Lower Stondon start at £56.38 for Luton (LTN), £112.75 for Stansted (STN), £123.00 for Heathrow (LHR), and £164.00 for Gatwick (LGW).'
      },
      {
        q: 'Can you collect groups of 5 to 8 passengers in Henlow for nights out in Hitchin or airport trips?',
        a: 'Yes. Our 6 Seater and 8 Seater cars are ideal for spa weekends, Hitchin restaurant evenings, weddings, and family airport transfers.'
      },
      {
        q: 'Do you cover Shillington, Mount Pleasant Golf Club, and Upper Stondon?',
        a: 'Yes—we cover all SG16 and neighbouring SG5 villages including Shillington, Lower Stondon, Upper Stondon, Mount Pleasant, and Clifton 24/7.'
      }
    ]
  },

  // =========================================================================
  // 5. CHICKSANDS — www.josruralcarschicksands.com (Priory Stone & Pine Woods)
  // =========================================================================
  {
    folder: '05-chicksands',
    slug: 'chicksands-sg17',
    townName: 'Chicksands',
    shortLabel: 'Chicksands Taxi (SG17)',
    brandTitle: "Jo's Rural Cars Chicksands",
    brandSub: 'CHICKSANDS SG17 • PRIORY, MOD & WOODLAND TAXIS',
    pageTitle: "Chicksands Taxi SG17, MOD & Priory House | Jo's Rural Cars",
    metaDescription: "Vetted 24/7 taxis for MOD Chicksands, Central Beds Council Priory House, Bike Park & SG17 villages. Luton £56.38, Flitwick/Arlesey rail links. 01462 677-677.",
    keywords: "Chicksands taxi, MOD Chicksands taxi, Priory House Chicksands taxi, Chicksands Bike Park taxi, Chicksands to Luton airport, Chicksands to Flitwick station, Chicksands to Arlesey station, Chicksands to Heathrow taxi, Haynes taxi, Clophill taxi, Jo's Rural Cars Chicksands",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Chicksands, Central Bedfordshire, SG17, United Kingdom',
    geoLat: '52.0439',
    geoLng: '-0.3547',
    heroImage: './assets/images/env_chicksands.jpg',
    heroImageAlt: "Private hire taxi along Chicksands priory stone wall and woodland pines",
    environment: {
      settingLabel: 'Chicksands Priory Stone • Rowney Warren Pines • Civic & MOD Hub',
      welcomeNote: 'Disciplined, DBS-vetted private hire for MOD Chicksands, Priory House Council HQ, Rowney Warren Woods & neighbouring Clophill/Silsoe — with instant digital receipts.',
      primaryPhone: { display: '01462 677-677', href: 'tel:+441462677677', tag: 'Chicksands 24/7 Desk' },
      secondaryPhone: { display: '01767 601-601', href: 'tel:+441767601601', tag: 'Bedfordshire Line' },
      localFacts: [
        { icon: '🛡️', label: 'Driver Standard', value: 'DBS-Vetted & Council Licensed' },
        { icon: '🏛️', label: 'Key Locations', value: 'MOD Gate & Priory House HQ' },
        { icon: '🚆', label: 'Dual Rail Links', value: 'Flitwick & Arlesey (12–17m)' },
        { icon: '🧾', label: 'Expense Ready', value: 'Itemised Digital Receipts' }
      ],
      quickChips: [
        { icon: '🏘️', label: 'Shefford / Campton £15.38', routeIndex: 0 },
        { icon: '🚆', label: 'Flitwick Rail £18.45', routeIndex: 1 },
        { icon: '🚆', label: 'Arlesey Rail £18.45', routeIndex: 2 },
        { icon: '✈️', label: 'Luton Airport £56.38', routeIndex: 4 },
        { icon: '✈️', label: 'Heathrow £123.00', routeIndex: 6 }
      ]
    },
    theme: {
      primary: '#162235',
      primaryLight: '#243550',
      surface: '#F6F7FA',
      surfaceTint: '#EAEFF5',
      accent: '#C99A2E',
      accentText: '#111B2A',
      highlight: '#2554B0',
      heroOverlay: 'linear-gradient(108deg, rgba(16, 26, 42, 0.91) 0%, rgba(22, 34, 53, 0.79) 52%, rgba(22, 34, 53, 0.42) 100%)'
    },
    heroBadge: 'Chicksands SG17 • MOD Chicksands, Priory House HQ & Rowney Warren',
    heroHeading: 'Dependable Vetted Taxis & Airport Cars in Chicksands',
    heroSubtitle: 'Calm, punctual, DBS-checked private hire for MOD Chicksands main gate, Central Bedfordshire Council (Priory House), Chicksands Priory, Bike Park, Clophill & Silsoe. Itemised expense receipts and fixed UK airport fares.',
    heroMetrics: [
      { value: 'Vetted', label: 'Licensed & DBS Drivers' },
      { value: '£56.38', label: 'Chicksands → Luton' },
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
        text: 'Luton (£56.38), Stansted (£112.75), Heathrow (£123.00), Gatwick (£164.00), and Manchester (£256.25)—all with instant electronic receipts suitable for military or corporate travel claims.'
      }
    ],
    routesTitle: 'Chicksands (SG17) Rail, Local & Airport Fixed Fares',
    routesSubtitle: 'Transparent fixed Saloon rates from MOD Chicksands, Priory House, and surrounding villages.',
    routes: [
      { type: 'local', from: 'Chicksands / Priory House (SG17)', to: 'Shefford High Street / Campton / Beadlow', miles: 3, duration: '6–9 min', fare: 15 },
      { type: 'local', from: 'Chicksands (SG17)', to: 'Flitwick Station (Thameslink) / Ampthill', miles: 6, duration: '12–16 min', fare: 18 },
      { type: 'local', from: 'Chicksands (SG17)', to: 'Arlesey Railway Station (Great Northern)', miles: 6, duration: '12–17 min', fare: 18 },
      { type: 'local', from: 'Chicksands (SG17)', to: 'Bedford Town & Midland Station (MK40)', miles: 10, duration: '18–24 min', fare: 24 },
      { type: 'airport', from: 'Chicksands / Haynes (SG17)', to: 'London Luton Airport (LTN)', miles: 15, duration: '24–32 min', fare: 55, fares: { sedan: 55, estate: 60, executive: 75, mpv: 90 } },
      { type: 'airport', from: 'Chicksands (SG17)', to: 'London Stansted Airport (STN)', miles: 38, duration: '48–58 min', fare: 110, fares: { sedan: 110, estate: 120, executive: 130, mpv: 160 } },
      { type: 'airport', from: 'Chicksands (SG17)', to: 'London Heathrow Airport (LHR)', miles: 52, duration: '64–80 min', fare: 120, fares: { sedan: 120, estate: 125, executive: 145, mpv: 170 } },
      { type: 'airport', from: 'Chicksands (SG17)', to: 'London Gatwick Airport (LGW)', miles: 85, duration: '95–115 min', fare: 160, fares: { sedan: 160, estate: 165, executive: 190, mpv: 230 } },
      { type: 'airport', from: 'Chicksands (SG17)', to: 'London City Airport (LCY)', miles: 56, duration: '72–86 min', fare: 145, fares: { sedan: 145, estate: 160, executive: 185, mpv: 230 } }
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
        quote: 'Punctual pre-booked transfers from MOD Chicksands main gate directly to Heathrow, Luton, Stansted, and Flitwick Station with instant itemized email receipts for expenses.',
        author: 'MOD Chicksands Transfers',
        route: 'MOD Chicksands → Heathrow Terminal 5'
      },
      {
        quote: 'Direct business pickups between Flitwick Station, Priory House council offices, and surrounding SG17 villages in quiet Standard or Executive saloons.',
        author: 'Priory House & Civic Travel',
        route: 'Flitwick Station ↔ Priory House Chicksands'
      },
      {
        quote: 'Estate, 6-seater, and 8-seater vehicles from Chicksands to London Luton Airport (LTN) from £56.38 (4-seater) / £61.50 (Estate) with all airport drop-off fees included.',
        author: 'Chicksands Airport Coverage',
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
        a: 'Both Flitwick Station (Thameslink to St Pancras/Luton/Gatwick) and Arlesey Station (Great Northern to King\'s Cross) are just 12–17 minutes from Chicksands, with fixed transfers from £18.45.'
      },
      {
        q: 'How much is a fixed taxi from Chicksands SG17 to Luton or Heathrow Airport?',
        a: 'Fixed 4-Seater quotes start from £56.38 to London Luton Airport (LTN), £112.75 to Stansted (STN), £123.00 to Heathrow (LHR), and £164.00 to Gatwick (LGW).'
      },
      {
        q: 'Can I book an Estate car or MPV for heavy kit bags or visits to Chicksands Bike Park?',
        a: 'Yes. Select our Executive Estate (4 passengers + generous luggage space) or Luxury 8-Seater MPV for extra bags, group training detachments, or outdoor equipment.'
      },
      {
        q: 'Which landline connects fastest for Chicksands, Clophill, Haynes, and Silsoe?',
        a: 'Call 01462 677-677 or 01767 601-601 anytime 24/7, or book directly on the interactive route map at josruralcars.co.uk.'
      }
    ]
  },

  // =========================================================================
  // 6. ARLESEY — www.josruralcarsarseley.com (Fast Commuter Rail & Parkland)
  // =========================================================================
  {
    folder: '06-arlesey',
    slug: 'arlesey-sg15',
    townName: 'Arlesey',
    shortLabel: 'Arlesey Taxi (SG15)',
    brandTitle: "Jo's Rural Cars Arlesey",
    brandSub: 'ARLESEY SG15 • STATION & FAIRFIELD PARK TAXIS',
    pageTitle: "Arlesey Taxi SG15, Station & Fairfield Park | Jo's Rural Cars",
    metaDescription: "24/7 taxi in Arlesey (SG15), Arlesey Railway Station, Fairfield Park & Stotfold. Luton Airport from £56.38, Stansted £112.75, Heathrow £123.00. Call 01462 677-677.",
    keywords: "Arlesey taxi, taxi Arlesey SG15, Arlesey railway station taxi, Fairfield Park taxi, Stotfold taxi, Arlesey to Luton airport taxi, Arlesey to Stansted taxi, Arlesey to Heathrow taxi, Arlesey to Hitchin taxi, Jo's Rural Cars Arlesey, 01462 677-677",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Arlesey, Central Bedfordshire, SG15, United Kingdom',
    geoLat: '52.0125',
    geoLng: '-0.2643',
    heroImage: './assets/images/env_arlesey.jpg',
    heroImageAlt: "Local taxi waiting outside Arlesey's red-brick commuter railway station and parkland",
    environment: {
      settingLabel: 'Arlesey Mainline Station • Victorian Fairfield Park • A1(M) J10',
      welcomeNote: 'Fast, commuter-friendly taxis serving Arlesey Railway Station, High Street, Fairfield Park & Stotfold — built for effortless train & airport connections.',
      primaryPhone: { display: '01462 677-677', href: 'tel:+441462677677', tag: 'Native 01462 Arlesey Line' },
      secondaryPhone: { display: '01767 601-601', href: 'tel:+441767601601', tag: 'Central Beds Line' },
      localFacts: [
        { icon: '🚆', label: 'Mainline Rail', value: 'Arlesey Station (37m King\'s Cross)' },
        { icon: '🌳', label: 'Parkland Hub', value: 'Fairfield Park & Stotfold' },
        { icon: '🛣️', label: 'Motorway Link', value: 'Minutes to A1(M) J10 & A507' },
        { icon: '✈️', label: 'Airport Fares', value: 'Luton £56.38 • Stansted £112.75' }
      ],
      quickChips: [
        { icon: '🌳', label: 'Fairfield / Stotfold £15.38', routeIndex: 0 },
        { icon: '🍽️', label: 'Hitchin / Letchworth £15.38', routeIndex: 2 },
        { icon: '✈️', label: 'Luton Airport £56.38', routeIndex: 4 },
        { icon: '✈️', label: 'Stansted £112.75', routeIndex: 5 },
        { icon: '✈️', label: 'Heathrow £123.00', routeIndex: 6 }
      ]
    },
    theme: {
      primary: '#18254A',
      primaryLight: '#253970',
      surface: '#F6F8FC',
      surfaceTint: '#E9EEF8',
      accent: '#E09F1F',
      accentText: '#111A36',
      highlight: '#2451B7',
      heroOverlay: 'linear-gradient(108deg, rgba(18, 29, 60, 0.90) 0%, rgba(24, 37, 74, 0.78) 52%, rgba(24, 37, 74, 0.42) 100%)'
    },
    heroBadge: 'Arlesey SG15 • Arlesey Station, Fairfield Park, Stotfold & A1(M) J10',
    heroHeading: 'Fast Station Taxis & Airport Cars for Arlesey & Fairfield',
    heroSubtitle: 'Your native 01462 677-677 taxi team covering Arlesey Railway Station, High Street, Fairfield Park, Stotfold & Hitchin. Guaranteed forecourt pickups for late trains, £56.38 fixed to Luton Airport, and £112.75 to Stansted.',
    heroMetrics: [
      { value: 'SG15', label: 'Arlesey Station Hub' },
      { value: '£56.38', label: 'Arlesey → Luton (LTN)' },
      { value: '£112.75', label: 'Arlesey → Stansted' },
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
        text: 'Rapid local cabs throughout Arlesey High Street, Chase House, Fairfield Hall, Fairfield Park (SG5), Stotfold, and Astwick—starting at just £15.38.'
      },
      {
        icon: '✈️',
        title: 'Luton (£56.38), Stansted (£112.75) & Heathrow (£123.00)',
        text: 'Quick A505 access to Luton Airport in 20–28 minutes and smooth A505/M11 runs to Stansted without paying expensive airport parking or rail changes.'
      },
      {
        icon: '📞',
        title: 'Native 01462 677-677 Local Dispatch',
        text: 'Call our local 01462 number anytime 24/7 or book online via josruralcars.co.uk with transparent route-map mileage and instant confirmation.'
      }
    ],
    routesTitle: 'Arlesey (SG15), Fairfield Park & Stotfold Fixed Fares',
    routesSubtitle: 'Fixed Saloon starting estimates with zero late-night surge charges.',
    routes: [
      { type: 'local', from: 'Arlesey Station / High St (SG15)', to: 'Fairfield Park / Stotfold / Henlow', miles: 3, duration: '6–10 min', fare: 15 },
      { type: 'local', from: 'Arlesey (SG15)', to: 'Lower Stondon / Champneys Henlow', miles: 4, duration: '8–11 min', fare: 15 },
      { type: 'local', from: 'Arlesey (SG15)', to: 'Hitchin / Letchworth Garden City (SG5–SG6)', miles: 5, duration: '10–14 min', fare: 15 },
      { type: 'local', from: 'Arlesey (SG15)', to: 'Shefford / Biggleswade (SG17–SG18)', miles: 6, duration: '11–15 min', fare: 16 },
      { type: 'airport', from: 'Arlesey / Fairfield Park (SG15)', to: 'London Luton Airport (LTN)', miles: 13, duration: '20–28 min', fare: 55, fares: { sedan: 55, estate: 60, executive: 75, mpv: 90 } },
      { type: 'airport', from: 'Arlesey / Stotfold (SG15)', to: 'London Stansted Airport (STN)', miles: 34, duration: '42–52 min', fare: 110, fares: { sedan: 110, estate: 120, executive: 130, mpv: 160 } },
      { type: 'airport', from: 'Arlesey (SG15)', to: 'London Heathrow Airport (LHR)', miles: 49, duration: '58–72 min', fare: 120, fares: { sedan: 120, estate: 125, executive: 145, mpv: 170 } },
      { type: 'airport', from: 'Arlesey (SG15)', to: 'London Gatwick Airport (LGW)', miles: 82, duration: '90–110 min', fare: 160, fares: { sedan: 160, estate: 165, executive: 190, mpv: 230 } },
      { type: 'airport', from: 'Arlesey (SG15)', to: 'London City Airport (LCY)', miles: 52, duration: '65–80 min', fare: 145, fares: { sedan: 145, estate: 160, executive: 185, mpv: 230 } }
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
        quote: 'Direct 24/7 dispatch on 01462 677-677 serving Fairfield Park, Arlesey High Street, and Arlesey Railway Station with fixed £56.38 transfers to London Luton Airport.',
        author: 'Fairfield Park & Arlesey Cabs',
        route: 'Fairfield Park / Arlesey → Luton Airport'
      },
      {
        quote: 'Fixed £112.75 inclusive airport transfers from Arlesey SG15 to London Stansted (STN) with flight tracking, 45-minute airport wait policy, and online SumUp payment.',
        author: 'Arlesey to Stansted Transfers',
        route: 'Arlesey SG15 ↔ Stansted Airport (STN)'
      },
      {
        quote: 'Door-to-door local journeys across Stotfold, Arlesey, and Hitchin including hospital appointments at Lister Hospital with clear upfront fares.',
        author: 'Stotfold & Lister Hospital Rides',
        route: 'Stotfold / Arlesey → Lister Hospital'
      }
    ],
    faqs: [
      {
        q: 'What is the local 01462 telephone number for a taxi at Arlesey Station?',
        a: 'Call 01462 677-677 (or 01767 601-601) 24/7 for immediate dispatch to Arlesey Railway Station, Arlesey High Street, Fairfield Park, and Stotfold, or book online at josruralcars.co.uk.'
      },
      {
        q: 'Do you cover Fairfield Park and Stotfold right next to Arlesey?',
        a: 'Yes! Fairfield Park, Fairfield Hall, Bannatyne Health Club, Stotfold, and Astwick are right beside Arlesey and covered 24/7 with local rides starting at £15.38.'
      },
      {
        q: 'How much is a fixed taxi from Arlesey SG15 to Luton or Stansted Airport?',
        a: 'Fixed Saloon airport transfers from Arlesey start from £56.38 to London Luton Airport (LTN), £112.75 to London Stansted (STN), £123.00 to Heathrow (LHR), and £164.00 to Gatwick (LGW).'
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
        a: 'Yes. Our 8 Seater cars accommodate up to 8 passengers and 8 suitcases, with child seats available on request.'
      }
    ]
  },

  // =========================================================================
  // 7. UPPER CALDECOTE — www.josruralcarsuppercaldecote.com (English Village Green)
  // =========================================================================
  {
    folder: '07-upper-caldecote',
    slug: 'upper-caldecote-sg18',
    townName: 'Upper Caldecote',
    shortLabel: 'Upper Caldecote Taxi (SG18)',
    brandTitle: "Jo's Rural Cars Upper Caldecote",
    brandSub: 'UPPER CALDECOTE SG18 • VILLAGE & AIRPORT CARS',
    pageTitle: "Upper Caldecote Taxi SG18 & Airport Cars | Jo's Rural Cars",
    metaDescription: "Dedicated 24/7 village taxi for Upper Caldecote, Lower Caldecote, Northill, Ickwell & Old Warden (SG18). Stations 5 min, Luton £61.50. Call 01767 601-601.",
    keywords: "Upper Caldecote taxi, Lower Caldecote taxi, Caldecote SG18 taxi, Northill taxi, Ickwell taxi, Old Warden taxi, Upper Caldecote to Biggleswade station, Upper Caldecote to Sandy station, Upper Caldecote to Luton airport, Upper Caldecote to Heathrow taxi, Jo's Rural Cars Upper Caldecote",
    geoRegion: 'GB-BDF',
    geoPlacename: 'Upper Caldecote, Central Bedfordshire, SG18, United Kingdom',
    geoLat: '52.1046',
    geoLng: '-0.2899',
    heroImage: './assets/images/env_upper_caldecote.jpg',
    heroImageAlt: "Local taxi beside Upper Caldecote's sunlit English village green and hedgerows",
    environment: {
      settingLabel: 'English Village Green • Northill & Ickwell Lanes • Golden Farmland',
      welcomeNote: 'Warm countryside private hire for Upper & Lower Caldecote, Northill, Ickwell Green & Old Warden — guaranteed rural pickups where app-only cabs fail.',
      primaryPhone: { display: '01767 601-601', href: 'tel:+441767601601', tag: 'Native 01767 Caldecote Line' },
      secondaryPhone: { display: '01462 677-677', href: 'tel:+441462677677', tag: 'Bedfordshire 24/7 Desk' },
      localFacts: [
        { icon: '🌾', label: 'Village Setting', value: 'Caldecote, Northill & Ickwell' },
        { icon: '🚆', label: '5-Min Stations', value: 'Biggleswade & Sandy Rail' },
        { icon: '🏡', label: 'Rural Promise', value: 'Confirmed Pre-Booked Pickups' },
        { icon: '✈️', label: 'Doorstep Flights', value: 'Luton £61.50 • Heathrow £123.00' }
      ],
      quickChips: [
        { icon: '🚆', label: 'Biggleswade £15.38', routeIndex: 0 },
        { icon: '🚆', label: 'Sandy Station £15.38', routeIndex: 1 },
        { icon: '🌿', label: 'Northill / Ickwell £15.38', routeIndex: 2 },
        { icon: '✈️', label: 'Luton Airport £61.50', routeIndex: 4 },
        { icon: '✈️', label: 'Heathrow £123.00', routeIndex: 6 }
      ]
    },
    theme: {
      primary: '#1E3423',
      primaryLight: '#2E4E36',
      surface: '#FAF8F2',
      surfaceTint: '#EFECE1',
      accent: '#C98A26',
      accentText: '#142417',
      highlight: '#2B6137',
      heroOverlay: 'linear-gradient(108deg, rgba(22, 41, 27, 0.90) 0%, rgba(30, 52, 35, 0.76) 52%, rgba(30, 52, 35, 0.38) 100%)'
    },
    heroBadge: 'Upper Caldecote SG18 • Lower Caldecote, Northill, Ickwell & Old Warden',
    heroHeading: 'Friendly Village Taxis & Airport Cars for Upper Caldecote',
    heroSubtitle: 'Dependable countryside private hire for Upper & Lower Caldecote, Northill, Ickwell Green, Thorncote Green, Hatch & Old Warden. Five minutes to Biggleswade & Sandy Stations with confirmed doorstep airport transfers.',
    heroMetrics: [
      { value: 'SG18', label: 'Caldecote & Northill' },
      { value: '5 Min', label: 'To Biggleswade / Sandy' },
      { value: '£61.50', label: 'Caldecote → Luton' },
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
        text: 'Direct fixed 4-Seater, Estate Car, 6-Seater, and 8-Seater MPV fares from Upper Caldecote to Luton (£61.50), Stansted (£112.75), Heathrow (£123.00), Gatwick (£164.00), and Manchester (£256.25).'
      }
    ],
    routesTitle: 'Upper Caldecote (SG18) Local & Airport Fixed Fares',
    routesSubtitle: 'Guaranteed door-to-door Saloon estimates from Upper & Lower Caldecote with flight monitoring.',
    routes: [
      { type: 'local', from: 'Upper Caldecote (SG18)', to: 'Biggleswade Station / Market Square / Retail Park', miles: 3, duration: '6–9 min', fare: 15 },
      { type: 'local', from: 'Upper Caldecote (SG18)', to: 'Sandy Railway Station / Town Centre (SG19)', miles: 3, duration: '6–10 min', fare: 15 },
      { type: 'local', from: 'Upper Caldecote (SG18)', to: 'Northill / Ickwell / Old Warden / Shuttleworth', miles: 3, duration: '5–9 min', fare: 15 },
      { type: 'local', from: 'Upper Caldecote (SG18)', to: 'Bedford Hospital & Midland Station (MK40)', miles: 9, duration: '16–22 min', fare: 22 },
      { type: 'airport', from: 'Upper / Lower Caldecote (SG18)', to: 'London Luton Airport (LTN)', miles: 20, duration: '28–38 min', fare: 60, fares: { sedan: 60, estate: 65, executive: 85, mpv: 90 } },
      { type: 'airport', from: 'Upper Caldecote (SG18)', to: 'London Stansted Airport (STN)', miles: 39, duration: '48–58 min', fare: 110, fares: { sedan: 110, estate: 120, executive: 130, mpv: 160 } },
      { type: 'airport', from: 'Upper Caldecote (SG18)', to: 'London Heathrow Airport (LHR)', miles: 53, duration: '65–80 min', fare: 120, fares: { sedan: 120, estate: 125, executive: 145, mpv: 170 } },
      { type: 'airport', from: 'Upper Caldecote (SG18)', to: 'London Gatwick Airport (LGW)', miles: 86, duration: '95–115 min', fare: 160, fares: { sedan: 160, estate: 165, executive: 190, mpv: 230 } },
      { type: 'airport', from: 'Upper Caldecote (SG18)', to: 'London City Airport (LCY)', miles: 57, duration: '72–86 min', fare: 145, fares: { sedan: 145, estate: 160, executive: 185, mpv: 230 } }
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
        quote: 'Dedicated rural village coverage across Upper Caldecote, Lower Caldecote, and Northill SG18 with direct 24/7 telephone booking on 01767 601-601 and fixed Heathrow fares.',
        author: 'Upper Caldecote Village Service',
        route: 'Upper Caldecote SG18 → Heathrow (LHR)'
      },
      {
        quote: 'Experienced local Central Bedfordshire drivers covering Ickwell Green, Old Warden, and Hitchin with door-to-door evening and rail transfers.',
        author: 'Ickwell & Old Warden Coverage',
        route: 'Hitchin → Ickwell / Upper Caldecote'
      },
      {
        quote: 'Family-sized 6-seater and 8-seater cars for holiday transfers from Lower Caldecote and Upper Caldecote direct to Luton, Stansted, Heathrow, Gatwick, and London City.',
        author: 'Holiday & Airport Group Travel',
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
        a: 'Call our local 01767 601-601 landline (or 01462 677-677), message WhatsApp +44 7426 885604, or use our online route calculator at josruralcars.co.uk.'
      },
      {
        q: 'How far are Biggleswade and Sandy Railway Stations from Upper Caldecote?',
        a: 'Both Biggleswade Station and Sandy Station are only 6–10 minutes away from Upper Caldecote, with quick local feeder fares starting from £15.38.'
      },
      {
        q: 'How much is a fixed taxi from Upper Caldecote SG18 to Luton, Stansted, or Heathrow?',
        a: 'Fixed Saloon transfers from Upper or Lower Caldecote start from £61.50 to Luton (LTN), £112.75 to Stansted (STN), £123.00 to Heathrow (LHR), and £164.00 to Gatwick (LGW).'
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
