import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const DOMAIN = 'https://www.josruralcars.co.uk';
const LASTMOD = '2026-12-24';
const INDEXNOW_KEY = 'josruralcarsuk2026indexnow89104';
const OFFICE_ADDRESS = 'The White House, 23 Clifton Road, Shefford, SG17 5AF';
const OFFICE_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=The+White+House%2C+23+Clifton+Road%2C+Shefford%2C+SG17+5AF%2C+UK';
const OFFICIAL_SAME_AS = [
  'https://www.josruralcars.com/',
  'https://www.josruralcarssandy.com/',
  'https://www.josruralcarsbiggleswade.com/',
  'https://www.josruralcarsshefford.com/',
  'https://www.josruralcarhenlow.com/',
  'https://www.josruralcarschicksands.com/',
  'https://www.josruralcarsarseley.com/',
  'https://www.josruralcarsuppercaldecote.com/',
  'https://www.instagram.com/josruralcars/',
  'https://www.facebook.com/share/1JHS5WYEWs/',
  'https://www.tiktok.com/@jos.rural.cars',
  OFFICE_MAPS_URL
];

const applyMarkup = (raw) => Math.floor((Math.round(raw * 100) * 1025 + 500) / 1000) / 100;
const gbp = (raw) => `£${applyMarkup(raw).toFixed(2)}`;

const TOWN_PAGES = [
  {
    slug: 'taxi-biggleswade',
    kind: 'town',
    name: 'Biggleswade',
    postcode: 'SG18',
    lat: 52.0858,
    lng: -0.2646,
    primaryPhone: '01767 601-601',
    primaryPhoneTel: '+441767601601',
    secondaryPhone: '01462 677-677',
    secondaryPhoneTel: '+441462677677',
    title: "Taxi Biggleswade SG18 | 24/7 Local Cabs & Airport Transfers | Jo's Rural Cars",
    description: "Licensed 24/7 taxi in Biggleswade (SG18). Local cabs, Biggleswade Station pickups, Shuttleworth, and fixed-price Luton, Heathrow, Stansted, Gatwick & London City airport transfers. Call 01767 601-601.",
    h1: 'Biggleswade Taxi Service (SG18) — Local Cabs & Fixed-Price UK Airport Transfers',
    intro: 'Reliable 24/7 private hire taxis across Biggleswade (SG18), Kings Reach, Biggleswade Railway Station, Biggleswade Retail Park, Old Warden, Shuttleworth, Langford, and all surrounding villages.',
    landmarks: ['Biggleswade Railway Station (Great Northern)', 'Kings Reach & Saxon Centre', 'Biggleswade Retail Park (A1)', 'Shuttleworth Collection & Old Warden', 'Langford, Broom & Dunton'],
    defaultPickup: 'Biggleswade, Central Bedfordshire, SG18',
    defaultDropoff: 'London Luton Airport (LTN)',
    fares: [
      { dest: 'London Luton Airport (LTN)', time: '~30 mins', s4: 55, es: 60, s6: 75, s8: 85 },
      { dest: 'London Stansted Airport (STN)', time: '~50 mins', s4: 110, es: 115, s6: 130, s8: 145 },
      { dest: 'London Heathrow Airport (LHR)', time: '~1h 15m', s4: 120, es: 125, s6: 145, s8: 170 },
      { dest: 'London City Airport (LCY)', time: '~1h 15m', s4: 135, es: 140, s6: 155, s8: 185 },
      { dest: 'London Gatwick Airport (LGW)', time: '~1h 35m', s4: 160, es: 165, s6: 185, s8: 220 }
    ],
    faqs: [
      { q: 'How do I book a local taxi in Biggleswade SG18?', a: 'Call our Biggleswade dispatch line directly on 01767 601-601, WhatsApp +44 7426 885604, or book online with our instant route map and fixed-price calculator.' },
      { q: 'How much is a taxi from Biggleswade to Luton Airport?', a: `A fixed-price 4 Seater transfer from Biggleswade (SG18) to London Luton Airport (LTN) is ${gbp(55)} fully inclusive of airport drop-off charges. 6 Seater (${gbp(75)}) and 8 Seater (${gbp(85)}) vehicles are also available.` },
      { q: 'Do you cover early-morning pickups from Biggleswade Station and Kings Reach?', a: 'Yes. We operate 24 hours a day, 7 days a week for pre-booked early morning flights, commuter trains from Biggleswade Railway Station, and late-night returns.' }
    ]
  },
  {
    slug: 'taxi-sandy',
    kind: 'town',
    name: 'Sandy',
    postcode: 'SG19',
    lat: 52.1290,
    lng: -0.2963,
    primaryPhone: '01767 601-601',
    primaryPhoneTel: '+441767601601',
    secondaryPhone: '01462 677-677',
    secondaryPhoneTel: '+441462677677',
    title: "Taxi Sandy SG19 | 24/7 Local Cabs & Airport Transfers | Jo's Rural Cars",
    description: "Book a licensed taxi in Sandy (SG19), Beeston, Girtford, Moggerhanger & RSPB The Lodge. Fixed-price Luton, Heathrow, Stansted & Gatwick airport transfers. Call 01767 601-601.",
    h1: 'Sandy Taxi Service (SG19) — 24/7 Local Private Hire & Airport Transfers',
    intro: 'Prompt, friendly local taxis serving Sandy (SG19), Sandy Railway Station, Beeston, Girtford, Blunham, Moggerhanger, Tempsford, Everton, and RSPB The Lodge — plus fixed-fare UK airport runs.',
    landmarks: ['Sandy Railway Station (East Coast Main Line)', 'Sandy Market Square & High Street', 'RSPB The Lodge Nature Reserve', 'Beeston, Girtford & Blunham', 'Tempsford, Moggerhanger & Everton'],
    defaultPickup: 'Sandy, Central Bedfordshire, SG19',
    defaultDropoff: 'London Luton Airport (LTN)',
    fares: [
      { dest: 'London Luton Airport (LTN)', time: '~35 mins', s4: 55, es: 60, s6: 75, s8: 85 },
      { dest: 'London Stansted Airport (STN)', time: '~55 mins', s4: 110, es: 115, s6: 130, s8: 145 },
      { dest: 'London Heathrow Airport (LHR)', time: '~1h 15m', s4: 120, es: 125, s6: 145, s8: 170 },
      { dest: 'London City Airport (LCY)', time: '~1h 20m', s4: 135, es: 140, s6: 155, s8: 185 },
      { dest: 'London Gatwick Airport (LGW)', time: '~1h 40m', s4: 160, es: 165, s6: 185, s8: 220 }
    ],
    faqs: [
      { q: 'What is the phone number for a taxi in Sandy SG19?', a: 'Call our local Sandy & Biggleswade booking desk on 01767 601-601 or WhatsApp +44 7426 885604 for 24/7 local taxis and airport transfers.' },
      { q: 'Do you pick up from Sandy Railway Station and surrounding villages?', a: 'Yes. We cover Sandy Station, Beeston, Girtford, Blunham, Moggerhanger, Tempsford, Potton, and all surrounding SG19 rural postcodes.' },
      { q: 'Are airport drop-off charges included in Sandy airport quotes?', a: 'Yes. All quoted booking fares are fully inclusive, covering applicable airport pick-up and drop-off point charges with no hidden extras.' }
    ]
  },
  {
    slug: 'taxi-shefford',
    kind: 'town',
    name: 'Shefford',
    postcode: 'SG17',
    lat: 52.0384,
    lng: -0.3315,
    primaryPhone: '01462 677-677',
    primaryPhoneTel: '+441462677677',
    secondaryPhone: '01767 601-601',
    secondaryPhoneTel: '+441767601601',
    title: "Taxi Shefford SG17 | Local Taxis & Airport Transfers | Jo's Rural Cars",
    description: "24/7 local taxi in Shefford (SG17), Clifton, Campton, Meppershall & Stanford. Fixed-price Luton, Heathrow, Stansted & Gatwick airport transfers. Call 01462 677-677.",
    h1: 'Shefford Taxi Service (SG17) — Local Private Hire & UK Airport Transfers',
    intro: 'Trusted Central Bedfordshire taxi service covering Shefford (SG17), Shefford High Street, Clifton, Campton, Meppershall, Southill, and Stanford — with 4, 6 & 8 seater standard and executive cars.',
    landmarks: ['Shefford High Street & Town Centre', 'Clifton & Meppershall Villages', 'Campton & Southill Park', 'Samuel Whitbread Academy Area', 'A507 Corridor & Stanford'],
    defaultPickup: 'Shefford, Central Bedfordshire, SG17',
    defaultDropoff: 'London Luton Airport (LTN)',
    fares: [
      { dest: 'London Luton Airport (LTN)', time: '~25 mins', s4: 55, es: 60, s6: 75, s8: 85 },
      { dest: 'London Stansted Airport (STN)', time: '~50 mins', s4: 110, es: 115, s6: 130, s8: 145 },
      { dest: 'London Heathrow Airport (LHR)', time: '~1h 10m', s4: 120, es: 125, s6: 145, s8: 170 },
      { dest: 'London City Airport (LCY)', time: '~1h 15m', s4: 135, es: 140, s6: 155, s8: 185 },
      { dest: 'London Gatwick Airport (LGW)', time: '~1h 30m', s4: 160, es: 165, s6: 185, s8: 220 }
    ],
    faqs: [
      { q: 'How do I call a taxi in Shefford SG17?', a: 'Call our Shefford, Henlow & Arlesey line on 01462 677-677 (or 01767 601-601) or book online 24/7 with instant fixed pricing.' },
      { q: 'How far is Luton Airport from Shefford by taxi?', a: `Luton Airport (LTN) is roughly 25 minutes from Shefford (SG17), with fixed inclusive fares starting from ${gbp(55)} in a 4 Seater.` },
      { q: 'Can I book an 8 seater taxi from Shefford for a family holiday?', a: 'Yes, we offer spacious 6 Seater, 8 Seater, and Executive Class vehicles ideal for families and luggage-heavy airport runs.' }
    ]
  },
  {
    slug: 'taxi-henlow',
    kind: 'town',
    name: 'Henlow',
    postcode: 'SG16',
    lat: 52.0332,
    lng: -0.2869,
    primaryPhone: '01462 677-677',
    primaryPhoneTel: '+441462677677',
    secondaryPhone: '01767 601-601',
    secondaryPhoneTel: '+441767601601',
    title: "Taxi Henlow SG16 & Champneys | Local Cabs & Airport Transfers | Jo's Rural Cars",
    description: "Reliable 24/7 taxi in Henlow (SG16), Henlow Camp, Champneys Health Spa & Stondon. Fixed-price Luton, Heathrow, Stansted & Gatwick airport transfers. Call 01462 677-677.",
    h1: 'Henlow Taxi Service (SG16) — Henlow Camp, Champneys & UK Airport Transfers',
    intro: 'Dedicated local taxis and executive transfers in Henlow (SG16), Henlow Camp, Champneys Henlow Health Spa, RAF Henlow, and Arlesey Station links — operating 24/7 with vetted local drivers.',
    landmarks: ['Champneys Henlow Health Spa', 'Henlow Village & Henlow Camp', 'Arlesey Railway Station (5 mins)', 'Lower Stondon & Upper Stondon', 'Hitchin & Letchworth Border'],
    defaultPickup: 'Henlow, Central Bedfordshire, SG16',
    defaultDropoff: 'London Luton Airport (LTN)',
    fares: [
      { dest: 'London Luton Airport (LTN)', time: '~25 mins', s4: 55, es: 60, s6: 75, s8: 85 },
      { dest: 'London Stansted Airport (STN)', time: '~48 mins', s4: 110, es: 115, s6: 130, s8: 145 },
      { dest: 'London Heathrow Airport (LHR)', time: '~1h 10m', s4: 120, es: 125, s6: 145, s8: 170 },
      { dest: 'London City Airport (LCY)', time: '~1h 12m', s4: 135, es: 140, s6: 155, s8: 185 },
      { dest: 'London Gatwick Airport (LGW)', time: '~1h 30m', s4: 160, es: 165, s6: 185, s8: 220 }
    ],
    faqs: [
      { q: 'Do you provide taxis to and from Champneys Henlow Health Spa?', a: 'Yes! We regularly transfer guests between Champneys Henlow, Arlesey Railway Station, Hitchin Station, London hotels, and all UK airports, with both Standard and Executive Class cars.' },
      { q: 'What number should I call for a taxi in Henlow SG16?', a: 'Call 01462 677-677 directly for fast local Henlow dispatch, or WhatsApp +44 7426 885604.' },
      { q: 'Are Executive Class cars available in Henlow?', a: 'Yes. Executive 4 Seater, Executive Estate, Executive 6 Seater (+£20.50), and Executive 8 Seater (+£30.75) upgrades are available.' }
    ]
  },
  {
    slug: 'taxi-chicksands',
    kind: 'town',
    name: 'Chicksands',
    postcode: 'SG17',
    lat: 52.0448,
    lng: -0.3602,
    primaryPhone: '01462 677-677',
    primaryPhoneTel: '+441462677677',
    secondaryPhone: '01767 601-601',
    secondaryPhoneTel: '+441767601601',
    title: "Taxi Chicksands SG17 & MOD Chicksands | Licensed Cabs | Jo's Rural Cars",
    description: "Licensed, council-vetted taxis in Chicksands (SG17), MOD Chicksands, Priory House & Haynes. 24/7 station runs and fixed-price UK airport transfers. Call 01462 677-677.",
    h1: 'Chicksands Taxi Service (SG17) — MOD Chicksands, Priory House & Airport Transfers',
    intro: 'DBS-checked, Central Bedfordshire Council licensed private hire taxis serving Chicksands (SG17), MOD Chicksands main gate, Central Bedfordshire Council Priory House, Haynes, and Deadman’s Cross.',
    landmarks: ['MOD Chicksands (Defence Intelligence)', 'Priory House (Central Bedfordshire Council)', 'Chicksands Wood & Bike Park', 'Haynes, Clophill & Campton', 'Flitwick & Arlesey Station Connections'],
    defaultPickup: 'Chicksands, Central Bedfordshire, SG17',
    defaultDropoff: 'London Luton Airport (LTN)',
    fares: [
      { dest: 'London Luton Airport (LTN)', time: '~25 mins', s4: 55, es: 60, s6: 75, s8: 85 },
      { dest: 'London Stansted Airport (STN)', time: '~52 mins', s4: 110, es: 115, s6: 130, s8: 145 },
      { dest: 'London Heathrow Airport (LHR)', time: '~1h 10m', s4: 120, es: 125, s6: 145, s8: 170 },
      { dest: 'London City Airport (LCY)', time: '~1h 15m', s4: 135, es: 140, s6: 155, s8: 185 },
      { dest: 'London Gatwick Airport (LGW)', time: '~1h 32m', s4: 160, es: 165, s6: 185, s8: 220 }
    ],
    faqs: [
      { q: 'Are your drivers vetted for MOD Chicksands and corporate transfers?', a: 'Yes. All drivers hold Central Bedfordshire Council Private Hire licensing with full enhanced DBS checks and clean, well-maintained vehicles.' },
      { q: 'Can I get a receipt for business expenses or defence travel?', a: 'Yes. All online SumUp/Stripe card payments and bookings include itemised payment confirmation receipts emailed directly to you.' },
      { q: 'Which train stations do you connect from Chicksands?', a: 'We offer quick connections from Chicksands to Flitwick Station (Thameslink), Arlesey Station, Biggleswade Station, and Bedford Station.' }
    ]
  },
  {
    slug: 'taxi-arlesey',
    kind: 'town',
    name: 'Arlesey',
    postcode: 'SG15',
    lat: 52.0110,
    lng: -0.2654,
    primaryPhone: '01462 677-677',
    primaryPhoneTel: '+441462677677',
    secondaryPhone: '01767 601-601',
    secondaryPhoneTel: '+441767601601',
    title: "Taxi Arlesey SG15 & Railway Station | 24/7 Local Cabs | Jo's Rural Cars",
    description: "Book a 24/7 taxi in Arlesey (SG15), Arlesey Railway Station, Fairfield Park & Stotfold. Fixed-price Luton, Stansted, Heathrow & Gatwick transfers. Call 01462 677-677.",
    h1: 'Arlesey Taxi Service (SG15) — Station Pickups, Fairfield Park & Airport Taxis',
    intro: 'Fast, punctual private hire taxis across Arlesey (SG15), Arlesey Railway Station (direct London King’s Cross line), Fairfield Park, Stotfold, Astwick, and Hitchin border.',
    landmarks: ['Arlesey Railway Station (Great Northern / Thameslink)', 'Fairfield Park & Fairfield Hall', 'Arlesey High Street & Church Lane', 'Stotfold & Astwick', 'Hitchin & Letchworth Commuter Links'],
    defaultPickup: 'Arlesey, Central Bedfordshire, SG15',
    defaultDropoff: 'London Luton Airport (LTN)',
    fares: [
      { dest: 'London Luton Airport (LTN)', time: '~22 mins', s4: 55, es: 60, s6: 75, s8: 85 },
      { dest: 'London Stansted Airport (STN)', time: '~45 mins', s4: 110, es: 115, s6: 130, s8: 145 },
      { dest: 'London Heathrow Airport (LHR)', time: '~1h 08m', s4: 120, es: 125, s6: 145, s8: 170 },
      { dest: 'London City Airport (LCY)', time: '~1h 10m', s4: 135, es: 140, s6: 155, s8: 185 },
      { dest: 'London Gatwick Airport (LGW)', time: '~1h 28m', s4: 160, es: 165, s6: 185, s8: 220 }
    ],
    faqs: [
      { q: 'Can I pre-book a pickup from Arlesey Railway Station?', a: 'Yes! Pre-book online or call 01462 677-677 and your driver will meet you outside Arlesey Station for onward travel to Fairfield Park, Henlow, Stotfold, Shefford, or Biggleswade.' },
      { q: 'How long is a taxi from Arlesey SG15 to Luton Airport?', a: `Luton Airport is approximately 22–25 minutes from Arlesey via the A505, with fixed inclusive fares from ${gbp(55)}.` },
      { q: 'Do you accept card and payment links?', a: 'Yes, pay securely online via SumUp, Apple Pay, Google Pay, Visa, Mastercard, or shareable Payment Link.' }
    ]
  },
  {
    slug: 'taxi-upper-caldecote',
    kind: 'town',
    name: 'Upper Caldecote',
    postcode: 'SG18',
    lat: 52.1003,
    lng: -0.3052,
    primaryPhone: '01767 601-601',
    primaryPhoneTel: '+441767601601',
    secondaryPhone: '01462 677-677',
    secondaryPhoneTel: '+441462677677',
    title: "Taxi Upper Caldecote SG18 & Northill | Rural Cabs | Jo's Rural Cars",
    description: "Reliable rural taxi in Upper Caldecote (SG18), Lower Caldecote, Northill, Ickwell & Old Warden. Local cabs & fixed-price UK airport transfers. Call 01767 601-601.",
    h1: 'Upper Caldecote Taxi Service (SG18) — Rural Village Cabs & Airport Transfers',
    intro: 'Dedicated village private hire serving Upper Caldecote (SG18), Lower Caldecote, Northill, Ickwell Green, Hatch, Thorncote Green, and Old Warden — where ride-hailing apps rarely reach.',
    landmarks: ['Upper Caldecote & Lower Caldecote (SG18)', 'Northill, Ickwell Green & Hatch', 'Old Warden & Shuttleworth Estate', 'Biggleswade & Sandy Station Drop-offs', 'Direct A1 Airport Access'],
    defaultPickup: 'Upper Caldecote, Central Bedfordshire, SG18',
    defaultDropoff: 'London Luton Airport (LTN)',
    fares: [
      { dest: 'London Luton Airport (LTN)', time: '~30 mins', s4: 55, es: 60, s6: 75, s8: 85 },
      { dest: 'London Stansted Airport (STN)', time: '~52 mins', s4: 110, es: 115, s6: 130, s8: 145 },
      { dest: 'London Heathrow Airport (LHR)', time: '~1h 15m', s4: 120, es: 125, s6: 145, s8: 170 },
      { dest: 'London City Airport (LCY)', time: '~1h 18m', s4: 135, es: 140, s6: 155, s8: 185 },
      { dest: 'London Gatwick Airport (LGW)', time: '~1h 35m', s4: 160, es: 165, s6: 185, s8: 220 }
    ],
    faqs: [
      { q: 'Do taxis pick up reliably in Upper Caldecote, Northill and Ickwell?', a: 'Yes! Unlike city-only apps, Jo’s Rural Cars is specifically based in Central Bedfordshire villages and covers Upper Caldecote, Lower Caldecote, Northill, and Ickwell 24/7.' },
      { q: 'What is the booking phone number for Upper Caldecote SG18?', a: 'Call 01767 601-601 or WhatsApp +44 7426 885604 anytime, or book your fixed fare online.' },
      { q: 'Can you provide wedding guest transfers for Old Warden / Shuttleworth?', a: 'Yes, we provide pre-booked 4, 6, and 8 seater cars plus Executive Class vehicles for Shuttleworth and rural village weddings.' }
    ]
  },
  {
    slug: 'taxi-potton',
    kind: 'town',
    name: 'Potton',
    postcode: 'SG19',
    lat: 52.1268,
    lng: -0.2143,
    primaryPhone: '01767 601-601',
    primaryPhoneTel: '+441767601601',
    secondaryPhone: '01462 677-677',
    secondaryPhoneTel: '+441462677677',
    title: "Taxi Potton SG19 & Gamlingay | 24/7 Local Cabs & Airports | Jo's Rural Cars",
    description: "Book a licensed taxi in Potton (SG19), Sutton, Wrestlingworth, Gamlingay & Cockayne Hatley. Fixed-price Luton, Stansted, Heathrow & Gatwick transfers. Call 01767 601-601.",
    h1: 'Potton Taxi Service (SG19) — 24/7 Market Town Cabs & Airport Transfers',
    intro: 'Punctual local taxis covering Potton Market Square (SG19), Sutton, Gamlingay, Wrestlingworth, Everton, Eyeworth, and Cockayne Hatley — with quick runs to Sandy/Biggleswade Stations and all UK airports.',
    landmarks: ['Potton Market Square & High Street', 'Sutton & John O’Gaunt Golf Club', 'Gamlingay & Wrestlingworth', 'Sandy & Biggleswade Station Runs', 'Cambridge & Bedford Commuter Links'],
    defaultPickup: 'Potton, Central Bedfordshire, SG19',
    defaultDropoff: 'London Stansted Airport (STN)',
    fares: [
      { dest: 'London Luton Airport (LTN)', time: '~35 mins', s4: 55, es: 60, s6: 75, s8: 85 },
      { dest: 'London Stansted Airport (STN)', time: '~48 mins', s4: 110, es: 115, s6: 130, s8: 145 },
      { dest: 'London Heathrow Airport (LHR)', time: '~1h 18m', s4: 120, es: 125, s6: 145, s8: 170 },
      { dest: 'London City Airport (LCY)', time: '~1h 18m', s4: 135, es: 140, s6: 155, s8: 185 },
      { dest: 'London Gatwick Airport (LGW)', time: '~1h 38m', s4: 160, es: 165, s6: 185, s8: 220 }
    ],
    faqs: [
      { q: 'How do I book a taxi in Potton SG19?', a: 'Call 01767 601-601 or WhatsApp +44 7426 885604 for 24/7 pickups across Potton, Sutton, Gamlingay, and Wrestlingworth.' },
      { q: 'Do you do taxi runs from Potton to Cambridge and Addenbrooke’s Hospital?', a: 'Yes! We regularly cover Potton to Cambridge City Centre, Cambridge Science Park, and Addenbrooke’s Hospital at transparent fixed fares.' },
      { q: 'Do you have estate cars for golf bags from John O’Gaunt Golf Club?', a: 'Yes. Choose our Estate Car, 6 Seater, or 8 Seater options for extra luggage and golf bags.' }
    ]
  },
  {
    slug: 'taxi-lower-stondon',
    kind: 'town',
    name: 'Lower Stondon & Campton',
    postcode: 'SG16',
    lat: 52.0176,
    lng: -0.3175,
    primaryPhone: '01462 677-677',
    primaryPhoneTel: '+441462677677',
    secondaryPhone: '01767 601-601',
    secondaryPhoneTel: '+441767601601',
    title: "Taxi Lower Stondon SG16 & Campton | Local Cabs & Airports | Jo's Rural Cars",
    description: "24/7 taxi in Lower Stondon (SG16), Upper Stondon, Campton, Meppershall & Shillington. Fixed-price Luton, Heathrow, Stansted & Gatwick airport transfers. Call 01462 677-677.",
    h1: 'Lower Stondon & Campton Taxi Service (SG16 / SG17) — Local & Airport Taxis',
    intro: 'Dependable 24/7 private hire cabs serving Lower Stondon (SG16), Upper Stondon, Campton (SG17), Shillington, Meppershall, and Hitchin Road — with direct access to Luton Airport and Hitchin/Arlesey Stations.',
    landmarks: ['Lower Stondon & Upper Stondon (SG16)', 'Campton & Meppershall (SG17)', 'Shillington & Barton-le-Clay Border', 'Mount Pleasant Golf Club', 'Hitchin & Arlesey Railway Stations'],
    defaultPickup: 'Lower Stondon, Central Bedfordshire, SG16',
    defaultDropoff: 'London Luton Airport (LTN)',
    fares: [
      { dest: 'London Luton Airport (LTN)', time: '~22 mins', s4: 55, es: 60, s6: 75, s8: 85 },
      { dest: 'London Stansted Airport (STN)', time: '~48 mins', s4: 110, es: 115, s6: 130, s8: 145 },
      { dest: 'London Heathrow Airport (LHR)', time: '~1h 08m', s4: 120, es: 125, s6: 145, s8: 170 },
      { dest: 'London City Airport (LCY)', time: '~1h 12m', s4: 135, es: 140, s6: 155, s8: 185 },
      { dest: 'London Gatwick Airport (LGW)', time: '~1h 28m', s4: 160, es: 165, s6: 185, s8: 220 }
    ],
    faqs: [
      { q: 'How quick is a taxi from Lower Stondon to Luton Airport?', a: `Luton Airport (LTN) is only 20–25 minutes from Lower Stondon (SG16), with fixed inclusive fares starting from ${gbp(55)}.` },
      { q: 'Which phone line covers Lower Stondon and Campton?', a: 'Call 01462 677-677 directly (or 01767 601-601) or WhatsApp +44 7426 885604 for immediate or pre-booked taxis.' },
      { q: 'Do you cover late-night pickups from Hitchin back to Lower Stondon?', a: 'Yes, we provide pre-booked late-night returns from Hitchin town centre and Hitchin Station back to Lower Stondon, Henlow, and Campton.' }
    ]
  }
];

const AIRPORT_PAGES = [
  {
    slug: 'luton-airport-taxi',
    kind: 'airport',
    code: 'LTN',
    name: 'London Luton Airport (LTN)',
    shortName: 'Luton Airport',
    image: '/assets/images/airport_luton.jpg',
    title: "Luton Airport Taxi (LTN) from Biggleswade & Sandy | Fixed Fares | Jo's Rural Cars",
    description: `Fixed-price London Luton Airport (LTN) taxi transfers from Biggleswade, Sandy, Shefford, Henlow, Arlesey & Central Bedfordshire from ${gbp(55)} inclusive of drop-off charges. 45-min airport wait & flight tracking.`,
    h1: 'London Luton Airport (LTN) Taxi Transfers — Fixed Inclusive Fares from Central Beds',
    intro: 'Our closest major airport — only 22–35 minutes from Arlesey, Henlow, Shefford, Lower Stondon, Biggleswade, Sandy, Potton, and Upper Caldecote. All quoted fares include airport pick-up & drop-off point charges with live flight tracking.',
    driveTime: '22–35 mins via A505 / A1',
    defaultPickup: 'Biggleswade, Central Bedfordshire, SG18',
    defaultDropoff: 'London Luton Airport (LTN)',
    prices: { s4: 55, es: 60, s6: 75, s8: 85 },
    highlights: [
      'Direct terminal drop-off & pick-up charges included — zero hidden airport fees',
      'Live flight tracking + 45 minutes airport waiting time after landing',
      'Standard 4 Seater, Estate Car, 6 Seater, 8 Seater & Executive Class fleet',
      '24/7 early-morning departures for easyJet, Ryanair, Wizz Air & TUI flights'
    ],
    faqs: [
      { q: 'How much is a taxi from Biggleswade or Sandy to Luton Airport?', a: `Fixed inclusive fares from Central Bedfordshire to London Luton Airport (LTN) are ${gbp(55)} (4 Seater), ${gbp(60)} (Estate Car), ${gbp(75)} (6 Seater), and ${gbp(85)} (8 Seater). Executive Class upgrades are +${gbp(20)} (+${gbp(30)} for 8 Seater).` },
      { q: 'Are Luton Airport drop-off zone fees included?', a: 'Yes. All quoted booking fares are fully inclusive, covering applicable pick-up and drop-off point charges at Luton Airport.' },
      { q: 'How long will my driver wait at Luton Airport arrivals?', a: 'We monitor your flight in real time and include up to 45 minutes waiting time after landing (waiting charges apply after 45 minutes).' }
    ]
  },
  {
    slug: 'heathrow-airport-taxi',
    kind: 'airport',
    code: 'LHR',
    name: 'London Heathrow Airport (LHR)',
    shortName: 'Heathrow Airport',
    image: '/assets/images/airport_heathrow.jpg',
    title: "Heathrow Airport Taxi (LHR) from Biggleswade & Sandy | Jo's Rural Cars",
    description: `Fixed-price London Heathrow Airport (LHR T2, T3, T4, T5) taxi transfers from Biggleswade, Sandy, Shefford, Henlow & Central Beds from ${gbp(120)} inclusive. Flight tracking & 24/7 dispatch.`,
    h1: 'London Heathrow Airport (LHR) Taxi Transfers — Terminals 2, 3, 4 & 5',
    intro: 'Stress-free door-to-terminal airport transfers from Sandy, Biggleswade, Shefford, Henlow, Chicksands, Arlesey, and Potton direct to Heathrow Terminals 2, 3, 4, and 5 with all drop-off charges included.',
    driveTime: '1h 10m – 1h 25m via A1(M) & M25',
    defaultPickup: 'Biggleswade, Central Bedfordshire, SG18',
    defaultDropoff: 'London Heathrow Terminal 5',
    prices: { s4: 120, es: 125, s6: 145, s8: 170 },
    highlights: [
      'All Heathrow Terminals covered: Terminal 2, Terminal 3, Terminal 4 & Terminal 5',
      'Terminal drop-off & pick-up charges fully included in your quoted fare',
      'Real-time flight monitoring for long-haul arrivals + 45 mins airport wait',
      'Executive Class saloons, estates, 6 & 8 seaters available for corporate & family travel'
    ],
    faqs: [
      { q: 'How much is a fixed-price taxi from Central Bedfordshire to Heathrow?', a: `Fixed inclusive fares to London Heathrow (LHR T2–T5) start at ${gbp(120)} (4 Seater), ${gbp(125)} (Estate Car), ${gbp(145)} (6 Seater), and ${gbp(170)} (8 Seater).` },
      { q: 'Do you track delayed long-haul flights into Heathrow?', a: 'Yes. Enter your flight number when booking and we track live touchdown times automatically so your driver meets you at arrivals.' },
      { q: 'What is your cancellation policy for Heathrow bookings?', a: 'No cancellations are allowed within 24 hours of your booking; extenuating circumstances require a call to our Bookings Office on 01767 601-601 or 01462 677-677.' }
    ]
  },
  {
    slug: 'stansted-airport-taxi',
    kind: 'airport',
    code: 'STN',
    name: 'London Stansted Airport (STN)',
    shortName: 'Stansted Airport',
    image: '/assets/images/airport_stansted.jpg',
    title: "Stansted Airport Taxi (STN) from Biggleswade & Sandy | Jo's Rural Cars",
    description: `Book a fixed-price London Stansted Airport (STN) taxi from Biggleswade, Sandy, Potton, Shefford, Henlow & Arlesey from ${gbp(110)} inclusive. 24/7 dispatch & flight tracking.`,
    h1: 'London Stansted Airport (STN) Taxi Transfers — Fixed Fares from Central Beds',
    intro: 'Direct, comfortable taxi and MPV transfers from Central Bedfordshire (Biggleswade, Sandy, Potton, Shefford, Henlow, Arlesey) straight to London Stansted Airport (STN) via A505 / A120.',
    driveTime: '45 – 55 mins via A505 & A120',
    defaultPickup: 'Biggleswade, Central Bedfordshire, SG18',
    defaultDropoff: 'London Stansted Airport (STN)',
    prices: { s4: 110, es: 115, s6: 130, s8: 145 },
    highlights: [
      'Fast cross-country transfer via A505 / M11 avoiding London congestion',
      'All Stansted Express Set Down & pick-up charges fully included',
      '24/7 dispatch for early 04:00 AM departures and midnight arrivals',
      '4, 6 & 8 Seater Standard and Executive vehicles with generous luggage capacity'
    ],
    faqs: [
      { q: 'How much is a taxi from Biggleswade or Sandy to Stansted Airport?', a: `Fixed inclusive fares to London Stansted Airport (STN) are ${gbp(110)} (4 Seater), ${gbp(115)} (Estate Car), ${gbp(130)} (6 Seater), and ${gbp(145)} (8 Seater).` },
      { q: 'Is the Stansted drop-off fee included in the price?', a: 'Yes. All quoted booking fares include applicable pick-up and drop-off point charges at Stansted Airport.' },
      { q: 'How long does it take to drive from Biggleswade to Stansted?', a: 'Typically 45 to 55 minutes via the A505 and M11 depending on traffic.' }
    ]
  },
  {
    slug: 'gatwick-airport-taxi',
    kind: 'airport',
    code: 'LGW',
    name: 'London Gatwick Airport (LGW)',
    shortName: 'Gatwick Airport',
    image: '/assets/images/airport_gatwick.jpg',
    title: "Gatwick Airport Taxi (LGW) from Biggleswade & Sandy | Jo's Rural Cars",
    description: `Fixed-price London Gatwick Airport (LGW North & South Terminals) taxi transfers from Biggleswade, Sandy, Shefford, Henlow & Central Bedfordshire from ${gbp(160)} inclusive.`,
    h1: 'London Gatwick Airport (LGW) Taxi Transfers — North & South Terminals',
    intro: 'Direct, reliable door-to-door transfers between Central Bedfordshire and London Gatwick North & South Terminals. Avoid multi-train luggage hassles with fixed inclusive fares and 24/7 licensed drivers.',
    driveTime: '1h 30m – 1h 45m via A1(M) & M25',
    defaultPickup: 'Biggleswade, Central Bedfordshire, SG18',
    defaultDropoff: 'London Gatwick South Terminal (LGW)',
    prices: { s4: 160, es: 165, s6: 185, s8: 220 },
    highlights: [
      'Both Gatwick North Terminal and South Terminal covered 24/7',
      'Airport drop-off and pick-up charges fully included in your quote',
      'Flight tracking included + 45 minutes airport wait after landing',
      'Comfortable long-distance 4, 6 & 8 Seater and Executive Class options'
    ],
    faqs: [
      { q: 'How much is a taxi from Central Bedfordshire to Gatwick Airport?', a: `Fixed inclusive fares to London Gatwick (LGW) are ${gbp(160)} (4 Seater), ${gbp(165)} (Estate Car), ${gbp(185)} (6 Seater), and ${gbp(220)} (8 Seater).` },
      { q: 'Do you pick up from both Gatwick North and South Terminals?', a: 'Yes, specify North or South Terminal and your flight number when booking so we track your arrival directly.' },
      { q: 'Can we book a return Gatwick airport transfer at the same time?', a: 'Yes — book online or call 01767 601-601 / 01462 677-677 to schedule outbound and return journeys together.' }
    ]
  },
  {
    slug: 'london-city-airport-taxi',
    kind: 'airport',
    code: 'LCY',
    name: 'London City Airport (LCY) & UK City Airports',
    shortName: 'London City Airport',
    image: '/assets/images/airport_london_city.jpg',
    title: "London City Airport Taxi (LCY) & UK City Airports | Jo's Rural Cars",
    description: `Fixed-price London City Airport (LCY) & UK City Airport taxi transfers from Biggleswade, Sandy, Shefford, Henlow & Central Beds from ${gbp(135)} inclusive. Corporate & executive travel.`,
    h1: 'London City Airport (LCY) & UK City Airports Taxi Transfers',
    intro: 'Executive business and leisure transfers from Central Bedfordshire direct to London City Airport (LCY, Royal Docks / Canary Wharf) plus UK regional city airports nationwide.',
    driveTime: '1h 10m – 1h 25m via A1(M) & A12',
    defaultPickup: 'Biggleswade, Central Bedfordshire, SG18',
    defaultDropoff: 'London City Airport (LCY)',
    prices: { s4: 135, es: 140, s6: 155, s8: 185 },
    highlights: [
      'Direct service to London City Airport (LCY), Canary Wharf & Docklands',
      'UK city airports also covered nationwide at fixed or £2.50/mile out-of-area rates',
      'Executive Class upgrades available for business and corporate passengers',
      'Itemised digital receipts & SumUp / Stripe / Payment Link billing'
    ],
    faqs: [
      { q: 'How much is a taxi from Biggleswade or Sandy to London City Airport (LCY)?', a: `Fixed inclusive fares to London City Airport (LCY) start from ${gbp(135)} (4 Seater), ${gbp(140)} (Estate Car), ${gbp(155)} (6 Seater), and ${gbp(185)} (8 Seater).` },
      { q: 'Do you cover other UK city airports too?', a: 'Yes! Alongside London City Airport (LCY), we cover all major UK city and regional airports nationwide with pre-booked fixed fares.' },
      { q: 'Are corporate and Executive Class transfers available for LCY?', a: 'Yes. Select Executive 4 Seater, Executive Estate, Executive 6 Seater, or Executive 8 Seater when booking.' }
    ]
  },
  {
    slug: 'manchester-airport-taxi',
    kind: 'airport',
    code: 'MAN',
    name: 'Manchester Airport (MAN)',
    shortName: 'Manchester Airport',
    image: '/assets/images/hero_car.jpg',
    title: "Manchester Airport Taxi (MAN) from Bedfordshire | Jo's Rural Cars",
    description: `Long-distance fixed-price Manchester Airport (MAN) taxi & 8-seater minibus transfers from Biggleswade, Sandy, Shefford & Central Bedfordshire from ${gbp(280)} inclusive.`,
    h1: 'Manchester Airport (MAN) Long-Distance Taxi Transfers from Central Bedfordshire',
    intro: 'Comfortable, private long-distance transfers from Central Bedfordshire (Sandy, Biggleswade, Shefford, Henlow, Arlesey, Potton) directly to Manchester Airport Terminals 1, 2 & 3.',
    driveTime: '2h 40m – 3h 05m via M1 & M6',
    defaultPickup: 'Biggleswade, Central Bedfordshire, SG18',
    defaultDropoff: 'Manchester Airport (MAN)',
    prices: { s4: 280, es: 300, s6: 350, s8: 400 },
    highlights: [
      'Direct door-to-terminal long-distance travel to Manchester T1, T2 & T3',
      'Fixed fully inclusive fare — zero surge pricing or motorway traffic meters',
      'Spacious 6 Seater, 8 Seater & Executive vehicles for long-haul luggage',
      'Online card & Payment Link booking with instant confirmation emails'
    ],
    faqs: [
      { q: 'How much is a taxi from Bedfordshire to Manchester Airport?', a: `Fixed inclusive fares to Manchester Airport (MAN) are ${gbp(280)} (4 Seater), ${gbp(300)} (Estate Car), ${gbp(350)} (6 Seater), and ${gbp(400)} (8 Seater).` },
      { q: 'Are all motorway and airport drop-off charges included?', a: 'Yes. Every quoted fare is fully inclusive of applicable airport pick-up and drop-off point charges.' },
      { q: 'Can we book an 8 seater for a family flying from Manchester?', a: 'Yes, our 8 Seater and Executive 8 Seater vehicles comfortably accommodate up to 8 passengers with 8 suitcases.' }
    ]
  }
];

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildBookingUrl(pickup, dropoff) {
  const params = new URLSearchParams({ pickup, dropoff });
  return `${DOMAIN}/?${params.toString()}#select-vehicle`;
}

function renderSharedStyles() {
  return `<style>
    :root{--navy:#0b1630;--navy-2:#16274d;--gold:#deb13b;--gold-dark:#b88a1e;--bg:#f8fafc;--card:#ffffff;--ink:#0f172a;--muted:#475569;--border:#e2e8f0}
    *{box-sizing:border-box}body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Inter,Arial,sans-serif;color:var(--ink);background:var(--bg);line-height:1.6}
    a{color:var(--navy);text-decoration:none}
    .topbar{background:var(--navy);color:#fff;padding:12px 16px;border-bottom:2px solid var(--gold)}
    .wrap{max-width:1080px;margin:0 auto;padding:0 16px}
    .nav{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
    .brand{display:flex;align-items:center;gap:10px;color:#fff;font-weight:800;font-size:1.05rem;letter-spacing:.4px}
    .brand img{width:40px;height:40px;border-radius:8px;object-fit:contain;background:#fff;padding:2px}
    .nav-cta{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 16px;border-radius:10px;font-weight:700;font-size:.9rem;border:1px solid transparent;cursor:pointer}
    .btn-gold{background:var(--gold);color:#0b1630}.btn-gold:hover{background:#eab93f}
    .btn-navy{background:var(--navy);color:#fff}.btn-navy:hover{background:var(--navy-2)}
    .btn-outline{background:#fff;color:var(--navy);border-color:#cbd5e1}.btn-outline:hover{border-color:var(--navy)}
    .btn-wa{background:#16a34a;color:#fff}
    .hero{background:linear-gradient(135deg,#0b1630 0%,#1a2e59 100%);color:#fff;padding:44px 0 40px}
    .crumbs{font-size:.82rem;color:#cbd5e1;margin-bottom:14px}.crumbs a{color:#fde68a}
    h1{margin:0 0 14px;font-size:clamp(1.65rem,3.4vw,2.45rem);line-height:1.2}
    .lead{font-size:1.04rem;color:#e2e8f0;max-width:780px;margin:0 0 22px}
    .hero-actions{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px}
    .trust-strip{display:flex;flex-wrap:wrap;gap:12px;font-size:.84rem;color:#fde68a;font-weight:600}
    .section{padding:36px 0}
    .card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:22px;box-shadow:0 4px 16px rgba(15,23,42,.04);margin-bottom:22px}
    h2{margin:0 0 12px;font-size:1.35rem;color:var(--navy)}
    .grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px}
    .table-wrap{overflow-x:auto}
    table{width:100%;border-collapse:collapse;font-size:.92rem}
    th,td{padding:11px 12px;border-bottom:1px solid var(--border);text-align:left}
    th{background:#f1f5f9;color:var(--navy);font-weight:700}
    .price{font-weight:800;color:var(--navy)}
    .pill-list{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0}
    .pill-list li{background:#f1f5f9;border:1px solid var(--border);border-radius:999px;padding:6px 12px;font-size:.85rem;font-weight:600;color:var(--navy)}
    .policy-box{background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:16px 18px;font-size:.88rem;color:#451a03}
    .faq-item{border-bottom:1px solid var(--border);padding:14px 0}.faq-item:last-child{border-bottom:0}
    .faq-item h3{margin:0 0 6px;font-size:1rem;color:var(--navy)}
    .faq-item p{margin:0;color:var(--muted);font-size:.93rem}
    .mesh{display:flex;flex-wrap:wrap;gap:8px}
    .mesh a{background:#fff;border:1px solid var(--border);border-radius:8px;padding:7px 11px;font-size:.83rem;font-weight:600;color:var(--navy)}
    .mesh a:hover{border-color:var(--gold);background:#fffbeb}
    footer{background:var(--navy);color:#cbd5e1;padding:28px 0;margin-top:24px;font-size:.86rem}
    footer a{color:#fde68a}
    .social-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px}
    .hero-img{width:100%;max-height:280px;object-fit:cover;border-radius:12px;border:1px solid rgba(255,255,255,.15);margin-top:16px}
  </style>`;
}

function renderInternalMesh(currentSlug) {
  const townLinks = TOWN_PAGES.map(t =>
    t.slug === currentSlug
      ? `<span style="background:#0b1630;color:#fde68a;border-radius:8px;padding:7px 11px;font-size:.83rem;font-weight:700;">${esc(t.name)} (${t.postcode})</span>`
      : `<a href="/${t.slug}/">${esc(t.name)} Taxi (${t.postcode})</a>`
  ).join('');
  const airportLinks = AIRPORT_PAGES.map(a =>
    a.slug === currentSlug
      ? `<span style="background:#0b1630;color:#fde68a;border-radius:8px;padding:7px 11px;font-size:.83rem;font-weight:700;">${esc(a.shortName)} (${a.code})</span>`
      : `<a href="/${a.slug}/">${esc(a.shortName)} (${a.code})</a>`
  ).join('');
  return `
    <div class="card">
      <h2>More Central Bedfordshire Town &amp; UK Airport Taxi Guides</h2>
      <p style="margin:0 0 10px;font-size:.88rem;color:var(--muted);">Explore all local Central Bedfordshire coverage areas and fixed-price UK airport routes operated 24/7 by Jo's Rural Cars:</p>
      <div class="mesh" style="margin-bottom:12px;">${townLinks}</div>
      <div class="mesh">${airportLinks}${currentSlug === 'partners' ? `<span style="background:#0b1630;color:#fde68a;border-radius:8px;padding:7px 11px;font-size:.83rem;font-weight:700;">Local Travel Partners</span>` : `<a href="/partners/">Local Partners &amp; Travel Guide</a>`}<a href="/">← Main Booking Calculator</a></div>
    </div>`;
}

function renderPage(page) {
  const canonical = `${DOMAIN}/${page.slug}/`;
  const bookUrl = buildBookingUrl(page.defaultPickup, page.defaultDropoff);
  const ogImage = `${DOMAIN}${page.image || '/assets/images/hero_car.jpg'}`;
  const isTown = page.kind === 'town';

  const ldGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: "Jo's Rural Cars Home", item: `${DOMAIN}/` },
          { '@type': 'ListItem', position: 2, name: isTown ? `${page.name} Taxi (${page.postcode})` : page.name, item: canonical }
        ]
      },
      {
        '@type': 'TaxiService',
        '@id': `${canonical}#service`,
        name: `Jo's Rural Cars — ${isTown ? `${page.name} (${page.postcode})` : page.name}`,
        url: canonical,
        image: ogImage,
        telephone: isTown ? page.primaryPhoneTel : '+441767601601',
        email: 'booking@josruralcar.com',
        priceRange: '££',
        currenciesAccepted: 'GBP',
        areaServed: [
          { '@type': isTown ? 'City' : 'Place', name: page.name, addressCountry: 'GB' },
          { '@type': 'AdministrativeArea', name: 'Central Bedfordshire' },
          { '@type': 'Country', name: 'United Kingdom' }
        ],
        provider: {
          '@type': 'LocalBusiness',
          name: "Jo's Rural Cars",
          url: `${DOMAIN}/`,
          telephone: ['+44 1767 601-601', '+44 1462 677-677'],
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'The White House, 23 Clifton Road',
            addressLocality: 'Shefford',
            addressRegion: 'Central Bedfordshire',
            postalCode: 'SG17 5AF',
            addressCountry: 'GB'
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: 52.0372,
            longitude: -0.3264
          },
          hasMap: OFFICE_MAPS_URL,
          sameAs: OFFICIAL_SAME_AS
        }
      },
      {
        '@type': 'FAQPage',
        mainEntity: page.faqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      }
    ]
  };

  const mainTableSection = isTown
    ? `
      <div class="card">
        <h2>Fixed-Price Airport Taxi Fares from ${esc(page.name)} (${esc(page.postcode)})</h2>
        <p style="margin:0 0 14px;font-size:.9rem;color:var(--muted);">All quoted fares are fully inclusive of airport pick-up &amp; drop-off point charges. Executive Class upgrades: +${gbp(20)} (4 Seater, Estate &amp; 6 Seater) or +${gbp(30)} (8 Seater).</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>UK Airport Destination</th>
                <th>Est. Time</th>
                <th>4 Seater</th>
                <th>Estate Car</th>
                <th>6 Seater</th>
                <th>8 Seater</th>
                <th>Book</th>
              </tr>
            </thead>
            <tbody>
              ${page.fares.map(f => `
                <tr>
                  <td><strong>${esc(f.dest)}</strong></td>
                  <td>${esc(f.time)}</td>
                  <td class="price">${gbp(f.s4)}</td>
                  <td class="price">${gbp(f.es)}</td>
                  <td class="price">${gbp(f.s6)}</td>
                  <td class="price">${gbp(f.s8)}</td>
                  <td><a class="btn btn-gold" style="padding:6px 10px;font-size:.8rem;" href="${esc(buildBookingUrl(page.defaultPickup, f.dest))}">Book →</a></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="grid-2">
        <div class="card">
          <h2>Local ${esc(page.name)} Pickup Areas &amp; Landmarks</h2>
          <ul class="pill-list">${page.landmarks.map(l => `<li>📍 ${esc(l)}</li>`).join('')}</ul>
          <p style="margin:14px 0 0;font-size:.9rem;color:var(--muted);">We also cover all surrounding Central Bedfordshire villages and UK-wide out-of-area journeys at <strong>£2.50 per mile</strong>.</p>
        </div>
        <div class="card">
          <h2>24/7 Local Dispatch Contacts</h2>
          <p style="margin:0 0 10px;"><strong>Primary Local Line:</strong> <a href="tel:${esc(page.primaryPhoneTel)}"><strong>${esc(page.primaryPhone)}</strong></a></p>
          <p style="margin:0 0 10px;"><strong>Alternative Line:</strong> <a href="tel:${esc(page.secondaryPhoneTel)}"><strong>${esc(page.secondaryPhone)}</strong></a></p>
          <p style="margin:0 0 10px;"><strong>WhatsApp Dispatch:</strong> <a href="https://wa.me/447426885604" target="_blank" rel="noopener noreferrer"><strong>+44 7426 885604</strong></a></p>
          <p style="margin:0 0 10px;"><strong>Bookings Email:</strong> <a href="mailto:booking@josruralcar.com">booking@josruralcar.com</a></p>
          <p style="margin:0 0 10px;"><strong>General Enquiries:</strong> <a href="mailto:info@josruralcar.com">info@josruralcar.com</a></p>
          <p style="margin:0;"><strong>Office Address:</strong> <a href="${esc(OFFICE_MAPS_URL)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">📍 ${esc(OFFICE_ADDRESS)} (Google Maps ↗)</a></p>
        </div>
      </div>`
    : `
      <div class="card">
        <h2>Fixed-Price ${esc(page.shortName)} (${esc(page.code)}) Taxi Fares — Standard &amp; Executive</h2>
        <p style="margin:0 0 14px;font-size:.9rem;color:var(--muted);">From Sandy, Biggleswade, Shefford, Henlow, Chicksands, Arlesey, Potton, Upper Caldecote &amp; Lower Stondon &bull; Est. drive time: <strong>${esc(page.driveTime)}</strong>.</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Vehicle Type</th>
                <th>Capacity</th>
                <th>Standard Fixed Fare</th>
                <th>Executive Class Fare</th>
                <th>Book Online</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>4 Seater</strong></td>
                <td>Up to 4 passengers &bull; 2–3 suitcases</td>
                <td class="price">${gbp(page.prices.s4)}</td>
                <td class="price">${gbp(page.prices.s4 + 20)}</td>
                <td><a class="btn btn-gold" style="padding:6px 10px;font-size:.8rem;" href="${esc(buildBookingUrl(page.defaultPickup, page.defaultDropoff))}">Book 4 Seater →</a></td>
              </tr>
              <tr>
                <td><strong>Estate Car</strong></td>
                <td>Up to 4 passengers &bull; 4 suitcases</td>
                <td class="price">${gbp(page.prices.es)}</td>
                <td class="price">${gbp(page.prices.es + 20)}</td>
                <td><a class="btn btn-gold" style="padding:6px 10px;font-size:.8rem;" href="${esc(buildBookingUrl(page.defaultPickup, page.defaultDropoff))}">Book Estate →</a></td>
              </tr>
              <tr>
                <td><strong>6 Seater</strong></td>
                <td>Up to 6 passengers &bull; 4–5 suitcases</td>
                <td class="price">${gbp(page.prices.s6)}</td>
                <td class="price">${gbp(page.prices.s6 + 20)}</td>
                <td><a class="btn btn-gold" style="padding:6px 10px;font-size:.8rem;" href="${esc(buildBookingUrl(page.defaultPickup, page.defaultDropoff))}">Book 6 Seater →</a></td>
              </tr>
              <tr>
                <td><strong>8 Seater</strong></td>
                <td>Up to 8 passengers &bull; 8 suitcases</td>
                <td class="price">${gbp(page.prices.s8)}</td>
                <td class="price">${gbp(page.prices.s8 + 30)}</td>
                <td><a class="btn btn-gold" style="padding:6px 10px;font-size:.8rem;" href="${esc(buildBookingUrl(page.defaultPickup, page.defaultDropoff))}">Book 8 Seater →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <h2>Why Book Your ${esc(page.shortName)} Transfer with Jo's Rural Cars?</h2>
        <ul style="margin:0;padding-left:20px;color:var(--ink);">
          ${page.highlights.map(h => `<li style="margin-bottom:8px;">✅ ${esc(h)}</li>`).join('')}
        </ul>
      </div>`;

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="alternate" hreflang="en-gb" href="${esc(canonical)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonical)}" />
  <meta name="geo.region" content="GB-BDF" />
  <meta name="geo.placename" content="${esc(isTown ? `${page.name}, Central Bedfordshire, UK` : `${page.name}, United Kingdom`)}" />
  <meta name="geo.position" content="${page.lat || 52.0858};${page.lng || -0.2646}" />
  <meta name="ICBM" content="${page.lat || 52.0858}, ${page.lng || -0.2646}" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="en_GB" />
  <meta property="og:site_name" content="Jo's Rural Cars" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:title" content="${esc(page.title)}" />
  <meta property="og:description" content="${esc(page.description)}" />
  <meta property="og:image" content="${esc(ogImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(page.title)}" />
  <meta name="twitter:description" content="${esc(page.description)}" />
  <meta name="twitter:image" content="${esc(ogImage)}" />
  <script type="application/ld+json">${JSON.stringify(ldGraph)}</script>
  ${renderSharedStyles()}
</head>
<body>
  <header class="topbar">
    <div class="wrap nav">
      <a class="brand" href="/">
        <img src="/assets/images/logo.png" alt="Jo's Rural Cars Official Logo" width="40" height="40" />
        <span>JO'S RURAL CARS &bull; CENTRAL BEDFORDSHIRE</span>
      </a>
      <div class="nav-cta">
        <a class="btn btn-outline" href="tel:+441767601601">📞 01767 601-601</a>
        <a class="btn btn-outline" href="tel:+441462677677">📞 01462 677-677</a>
        <a class="btn btn-gold" href="${esc(bookUrl)}">Book Online &amp; View Map →</a>
      </div>
    </div>
  </header>

  <section class="hero">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="/">Home (josruralcars.co.uk)</a> &rsaquo; <span>${esc(isTown ? `${page.name} Taxi (${page.postcode})` : `${page.shortName} (${page.code})`)}</span>
      </nav>
      <h1>${esc(page.h1)}</h1>
      <p class="lead">${esc(page.intro)}</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="${esc(bookUrl)}">🚕 Book Now &amp; Calculate Route Map →</a>
        <a class="btn btn-outline" href="tel:${esc(isTown ? page.primaryPhoneTel : '+441767601601')}">📞 Call ${esc(isTown ? page.primaryPhone : '01767 601-601')}</a>
        <a class="btn btn-wa" href="https://wa.me/447426885604" target="_blank" rel="noopener noreferrer">💬 WhatsApp +44 7426 885604</a>
      </div>
      <div class="trust-strip">
        <span>✓ Licensed Central Bedfordshire Drivers</span>
        <span>✓ All-Inclusive Airport Drop-Off Fares</span>
        <span>✓ 45 Mins Airport Waiting Time</span>
        <span>✓ Pay via SumUp, Card or Payment Link</span>
      </div>
      <p style="margin:12px 0 0;font-size:.86rem;color:#e2e8f0;">
        📍 <strong>Office:</strong> <a href="${esc(OFFICE_MAPS_URL)}" target="_blank" rel="noopener noreferrer" style="color:#fde68a;text-decoration:underline;">${esc(OFFICE_ADDRESS)} (Open in Google Maps ↗)</a>
      </p>
      ${!isTown && page.image ? `<img class="hero-img" src="${esc(page.image)}" alt="${esc(page.name)} — Jo's Rural Cars UK Airport Transfer" loading="eager" />` : ''}
    </div>
  </section>

  <main class="section">
    <div class="wrap">
      ${mainTableSection}

      <div class="policy-box" style="margin-bottom:22px;">
        <strong>✅ All-Inclusive Fares:</strong> All quoted booking fares are fully inclusive, covering any applicable pick-up and drop-off point charges at airports where these services are available. No additional charges will apply for these services.<br/>
        <strong>⏱️ Airport Waiting Policy:</strong> Drivers wait up to 45 minutes at the airport after landing; waiting charges apply after 45 minutes.<br/>
        <strong>🚫 Cancellation Policy:</strong> No cancellations allowed 24hrs before your booking. Extenuating circumstances require a call to our Bookings Office (<a href="tel:+441767601601">01767 601-601</a> / <a href="tel:+441462677677">01462 677-677</a>) for confirmation.
      </div>

      <div class="card">
        <h2>Frequently Asked Questions — ${esc(page.name)}</h2>
        ${page.faqs.map(f => `
          <div class="faq-item">
            <h3>${esc(f.q)}</h3>
            <p>${esc(f.a)}</p>
          </div>`).join('')}
      </div>

      ${renderInternalMesh(page.slug)}
    </div>
  </main>

  <footer>
    <div class="wrap">
      <strong>JO'S RURAL CARS</strong> &bull; <a href="${esc(OFFICE_MAPS_URL)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">📍 ${esc(OFFICE_ADDRESS)} (Google Maps ↗)</a><br/>
      Central Bedfordshire Local Taxis &amp; UK Airport Transfers &bull;
      <a href="tel:+441767601601">01767 601-601</a> &bull;
      <a href="tel:+441462677677">01462 677-677</a> &bull;
      <a href="mailto:booking@josruralcar.com">booking@josruralcar.com</a> &bull;
      <a href="mailto:info@josruralcar.com">info@josruralcar.com</a> &bull;
      <a href="mailto:accounts@josruralcar.com">accounts@josruralcar.com</a> &bull;
      <a href="mailto:complaint@josruralcar.com">complaint@josruralcar.com</a>
      <div class="social-row">
        <span>Follow us:</span>
        <a href="https://www.instagram.com/josruralcars?utm_source=qr&amp;hvrq=M2QxdW55ZXV2Z3Q2" target="_blank" rel="noopener noreferrer">Instagram</a> &bull;
        <a href="https://www.facebook.com/share/1JHS5WYEWs/" target="_blank" rel="noopener noreferrer">Facebook</a> &bull;
        <a href="https://www.tiktok.com/@jos.rural.cars?_r=1&amp;_t=ZS-9BnEJ3CUkk9" target="_blank" rel="noopener noreferrer">TikTok</a> &bull;
        <a href="/">Main Website</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

function renderPartnersPage() {
  const canonical = `${DOMAIN}/partners/`;
  const ldGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: "Jo's Rural Cars Home", item: `${DOMAIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Local Travel Guide & Taxi Partners', item: canonical }
        ]
      },
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: "Central Bedfordshire Local Travel Guide & Taxi Partners | Jo's Rural Cars",
        description: "Official Central Bedfordshire airport transfer guide, railway station taxi connections, and local hospitality partner link kit for hotels, B&Bs, wedding venues, and community sites around Shefford, Biggleswade, Sandy & Henlow.",
        inLanguage: 'en-GB',
        about: {
          '@type': 'LocalBusiness',
          name: "Jo's Rural Cars",
          url: `${DOMAIN}/`,
          telephone: ['+44 1767 601-601', '+44 1462 677-677'],
          email: 'booking@josruralcar.com',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'The White House, 23 Clifton Road',
            addressLocality: 'Shefford',
            addressRegion: 'Central Bedfordshire',
            postalCode: 'SG17 5AF',
            addressCountry: 'GB'
          },
          geo: { '@type': 'GeoCoordinates', latitude: 52.0372, longitude: -0.3264 },
          hasMap: OFFICE_MAPS_URL,
          sameAs: OFFICIAL_SAME_AS
        }
      }
    ]
  };

  const snippetMain = `<a href="https://www.josruralcars.co.uk/" target="_blank" rel="noopener">Jo's Rural Cars — 24/7 Central Bedfordshire Taxi &amp; Fixed-Price Airport Transfers</a>`;
  const snippetShefford = `<a href="https://www.josruralcars.co.uk/taxi-shefford/" target="_blank" rel="noopener">Local Shefford, Henlow &amp; Chicksands Taxi — Jo's Rural Cars (01462 677-677)</a>`;
  const snippetLuton = `<a href="https://www.josruralcars.co.uk/luton-airport-taxi/" target="_blank" rel="noopener">Fixed-Price Luton &amp; London Airport Transfers from Central Bedfordshire — Jo's Rural Cars</a>`;

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Central Bedfordshire Local Travel Guide &amp; Taxi Partners | Jo's Rural Cars</title>
  <meta name="description" content="Central Bedfordshire local taxi &amp; UK airport transfer travel reference guide for hotels, B&amp;Bs, wedding venues, Champneys guests, corporate offices &amp; parish sites. Based in Shefford SG17 5AF." />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="alternate" hreflang="en-gb" href="${esc(canonical)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonical)}" />
  <meta name="geo.region" content="GB-BDF" />
  <meta name="geo.placename" content="The White House, 23 Clifton Road, Shefford, SG17 5AF, Central Bedfordshire, UK" />
  <meta name="geo.position" content="52.0372;-0.3264" />
  <meta name="ICBM" content="52.0372, -0.3264" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="en_GB" />
  <meta property="og:site_name" content="Jo's Rural Cars" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:title" content="Central Bedfordshire Local Travel Guide &amp; Taxi Partners | Jo's Rural Cars" />
  <meta property="og:description" content="Fixed-price UK airport transfer times, Central Bedfordshire station links, and partner website link snippets for local hotels, venues, and community directories." />
  <meta property="og:image" content="${DOMAIN}/assets/images/hero_car.jpg" />
  <script type="application/ld+json">${JSON.stringify(ldGraph)}</script>
  ${renderSharedStyles()}
  <style>
    .code-box{background:#0f172a;color:#e2e8f0;padding:12px 14px;border-radius:10px;font-family:ui-monospace,Consolas,monospace;font-size:.82rem;overflow-x:auto;margin:8px 0 10px;border:1px solid #334155}
    .copy-btn{background:#0b1630;color:#fde68a;border:1px solid #d4af37;padding:7px 12px;border-radius:8px;font-size:.82rem;font-weight:700;cursor:pointer}
    .copy-btn:hover{background:#1e293b}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="wrap nav">
      <a class="brand" href="/">
        <img src="/assets/images/logo.png" alt="Jo's Rural Cars Official Logo" width="40" height="40" />
        <span>JO'S RURAL CARS &bull; CENTRAL BEDFORDSHIRE</span>
      </a>
      <div class="nav-cta">
        <a class="btn btn-outline" href="tel:+441767601601">📞 01767 601-601</a>
        <a class="btn btn-outline" href="tel:+441462677677">📞 01462 677-677</a>
        <a class="btn btn-gold" href="/#select-vehicle">Book Online →</a>
      </div>
    </div>
  </header>

  <section class="hero">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="/">Home (josruralcars.co.uk)</a> &rsaquo; <span>Local Travel Guide &amp; Partners</span>
      </nav>
      <h1>Central Bedfordshire Local Travel Guide &amp; Hospitality Taxi Partners</h1>
      <p class="lead">A practical local travel reference for Central Bedfordshire hotels, B&amp;Bs, wedding venues, parish websites, corporate offices, and visitors travelling between Shefford, Biggleswade, Sandy, Henlow, Chicksands, Arlesey, UK rail stations, and major UK airports.</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="/#select-vehicle">🚕 Calculate Route &amp; Book Transfer →</a>
        <a class="btn btn-outline" href="mailto:booking@josruralcar.com?subject=Local%20Taxi%20Partner%20Enquiry">🤝 Become a Local Partner</a>
        <a class="btn btn-wa" href="https://wa.me/447426885604" target="_blank" rel="noopener noreferrer">💬 WhatsApp Dispatch</a>
      </div>
      <p style="margin:12px 0 0;font-size:.86rem;color:#e2e8f0;">
        📍 <strong>Head Office:</strong> <a href="${esc(OFFICE_MAPS_URL)}" target="_blank" rel="noopener noreferrer" style="color:#fde68a;text-decoration:underline;">${esc(OFFICE_ADDRESS)} (Open in Google Maps ↗)</a>
      </p>
    </div>
  </section>

  <main class="section">
    <div class="wrap">
      <div class="card">
        <h2>Central Bedfordshire UK Airport Transfer Times &amp; Inclusive Fares</h2>
        <p style="margin:0 0 14px;font-size:.9rem;color:var(--muted);">All quoted booking fares are fully inclusive, covering applicable airport pick-up and drop-off point charges where available. Standard &amp; Executive Class cars available 24/7.</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>UK Airport</th>
                <th>Typical Drive Time (Central Beds)</th>
                <th>4 Seater</th>
                <th>Estate Car</th>
                <th>6 Seater</th>
                <th>8 Seater</th>
                <th>Dedicated Guide</th>
              </tr>
            </thead>
            <tbody>
              ${AIRPORT_PAGES.map(a => `
                <tr>
                  <td><strong>${esc(a.shortName)} (${esc(a.code)})</strong></td>
                  <td>${esc(a.driveTime)}</td>
                  <td class="price">${gbp(a.prices.s4)}</td>
                  <td class="price">${gbp(a.prices.es)}</td>
                  <td class="price">${gbp(a.prices.s6)}</td>
                  <td class="price">${gbp(a.prices.s8)}</td>
                  <td><a href="/${esc(a.slug)}/"><strong>View Guide →</strong></a></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2>Local Venues, Rail Stations &amp; Destinations Served</h2>
          <ul class="pill-list">
            <li>🚂 Arlesey Railway Station (SG15)</li>
            <li>🚂 Biggleswade Railway Station (SG18)</li>
            <li>🚂 Sandy Railway Station (SG19)</li>
            <li>🚂 Flitwick &amp; Hitchin Stations</li>
            <li>🌿 Champneys Henlow Health Spa</li>
            <li>✈️ Shuttleworth &amp; Old Warden Park</li>
            <li>🏛️ MOD Chicksands &amp; Priory House</li>
            <li>🌲 RSPB The Lodge (Sandy)</li>
            <li>⛳ John O'Gaunt Golf Club (Sutton)</li>
            <li>🏥 Bedford, Lister &amp; Addenbrooke's Hospitals</li>
          </ul>
        </div>
        <div class="card">
          <h2>Official Business Details (For Directories &amp; Partners)</h2>
          <p style="margin:0 0 8px;"><strong>Business Name:</strong> Jo's Rural Cars</p>
          <p style="margin:0 0 8px;"><strong>Official Address:</strong> <a href="${esc(OFFICE_MAPS_URL)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${esc(OFFICE_ADDRESS)} (Google Maps ↗)</a></p>
          <p style="margin:0 0 8px;"><strong>Primary Landlines:</strong> <a href="tel:+441767601601">01767 601-601</a> &bull; <a href="tel:+441462677677">01462 677-677</a></p>
          <p style="margin:0 0 8px;"><strong>WhatsApp (24/7):</strong> <a href="https://wa.me/447426885604" target="_blank" rel="noopener noreferrer">+44 7426 885604</a></p>
          <p style="margin:0 0 8px;"><strong>Bookings:</strong> <a href="mailto:booking@josruralcar.com">booking@josruralcar.com</a></p>
          <p style="margin:0 0 8px;"><strong>General Enquiries:</strong> <a href="mailto:info@josruralcar.com">info@josruralcar.com</a></p>
          <p style="margin:0;"><strong>Accounts / Corporate:</strong> <a href="mailto:accounts@josruralcar.com">accounts@josruralcar.com</a></p>
        </div>
      </div>

      <div class="card">
        <h2>Link to Jo's Rural Cars (For Local Hotels, B&amp;Bs, Venues &amp; Community Sites)</h2>
        <p style="margin:0 0 14px;font-size:.92rem;color:var(--muted);">If you run a hotel, guesthouse, Airbnb, wedding venue, pub, or local Bedfordshire community page and want to share a trusted local 24/7 licensed taxi link on your <em>"Getting Here"</em> or <em>"Local Taxis"</em> page, feel free to copy any snippet below:</p>

        <p style="margin:0;font-weight:700;font-size:.9rem;">1. Main Central Bedfordshire Taxi &amp; Airport Transfers Link:</p>
        <div class="code-box" id="snip1">${esc(snippetMain)}</div>
        <button class="copy-btn" type="button" onclick="copySnippet('snip1', this)">Copy HTML Link</button>

        <p style="margin:16px 0 0;font-weight:700;font-size:.9rem;">2. Shefford, Henlow &amp; Chicksands Local Taxi Link:</p>
        <div class="code-box" id="snip2">${esc(snippetShefford)}</div>
        <button class="copy-btn" type="button" onclick="copySnippet('snip2', this)">Copy HTML Link</button>

        <p style="margin:16px 0 0;font-weight:700;font-size:.9rem;">3. Luton &amp; UK Airport Transfers Link:</p>
        <div class="code-box" id="snip3">${esc(snippetLuton)}</div>
        <button class="copy-btn" type="button" onclick="copySnippet('snip3', this)">Copy HTML Link</button>
      </div>

      ${renderInternalMesh('partners')}
    </div>
  </main>

  <footer>
    <div class="wrap">
      <strong>JO'S RURAL CARS</strong> &bull; <a href="${esc(OFFICE_MAPS_URL)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">📍 ${esc(OFFICE_ADDRESS)} (Google Maps ↗)</a><br/>
      Central Bedfordshire Local Taxis &amp; UK Airport Transfers &bull;
      <a href="tel:+441767601601">01767 601-601</a> &bull;
      <a href="tel:+441462677677">01462 677-677</a> &bull;
      <a href="mailto:booking@josruralcar.com">booking@josruralcar.com</a> &bull;
      <a href="mailto:info@josruralcar.com">info@josruralcar.com</a> &bull;
      <a href="mailto:accounts@josruralcar.com">accounts@josruralcar.com</a> &bull;
      <a href="mailto:complaint@josruralcar.com">complaint@josruralcar.com</a>
      <div class="social-row">
        <span>Follow us:</span>
        <a href="https://www.instagram.com/josruralcars?utm_source=qr&amp;hvrq=M2QxdW55ZXV2Z3Q2" target="_blank" rel="noopener noreferrer">Instagram</a> &bull;
        <a href="https://www.facebook.com/share/1JHS5WYEWs/" target="_blank" rel="noopener noreferrer">Facebook</a> &bull;
        <a href="https://www.tiktok.com/@jos.rural.cars?_r=1&amp;_t=ZS-9BnEJ3CUkk9" target="_blank" rel="noopener noreferrer">TikTok</a> &bull;
        <a href="/">Main Website</a>
      </div>
    </div>
  </footer>
  <script>
    function copySnippet(id, btn) {
      var text = document.getElementById(id).textContent;
      navigator.clipboard.writeText(text).then(function() {
        var orig = btn.textContent;
        btn.textContent = '✓ Copied HTML Link!';
        setTimeout(function() { btn.textContent = orig; }, 2000);
      });
    }
  </script>
</body>
</html>`;
}

const allPages = [...TOWN_PAGES, ...AIRPORT_PAGES];

for (const page of allPages) {
  const outDir = path.join(PUBLIC_DIR, page.slug);
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'index.html');
  fs.writeFileSync(outFile, renderPage(page), 'utf8');
  const kb = (fs.statSync(outFile).size / 1024).toFixed(1);
  console.log(`✅ Built public/${page.slug}/index.html (${kb} KB)`);
}

// Build dedicated Local Travel Guide & Partners backlink hub page
const partnersDir = path.join(PUBLIC_DIR, 'partners');
fs.mkdirSync(partnersDir, { recursive: true });
const partnersFile = path.join(partnersDir, 'index.html');
fs.writeFileSync(partnersFile, renderPartnersPage(), 'utf8');
console.log(`✅ Built public/partners/index.html (${(fs.statSync(partnersFile).size / 1024).toFixed(1)} KB)`);

// Write IndexNow verification key file
const keyFile = path.join(PUBLIC_DIR, `${INDEXNOW_KEY}.txt`);
fs.writeFileSync(keyFile, INDEXNOW_KEY, 'utf8');
console.log(`✅ Wrote IndexNow key file: public/${INDEXNOW_KEY}.txt`);

// Build llms.txt for AI search engines (ChatGPT Search, Perplexity, Copilot, Google AI Overviews)
const llmsTxt = `# Jo's Rural Cars — Central Bedfordshire 24/7 Taxi & UK Airport Transfers

> Licensed 24/7 private hire taxi and fixed-price UK airport transfer service based in Shefford, Central Bedfordshire, serving Sandy, Biggleswade, Shefford, Henlow, Chicksands, Arlesey, Upper Caldecote, Potton, Lower Stondon, and all surrounding villages.

## Official Business Details
- Business Name: Jo's Rural Cars
- Website: ${DOMAIN}/
- Head Office Address: ${OFFICE_ADDRESS}
- Google Maps: ${OFFICE_MAPS_URL}
- Dispatch Landlines: 01767 601-601 (Biggleswade, Sandy, Potton) | 01462 677-677 (Shefford, Henlow, Arlesey, Chicksands)
- WhatsApp (24/7): +44 7426 885604
- Emails: booking@josruralcar.com (Bookings) | info@josruralcar.com (Info) | accounts@josruralcar.com (Accounts) | complaint@josruralcar.com (Complaints)
- Fleet: Standard & Executive Class 4 Seater, Estate Car, 6 Seater, and 8 Seater vehicles
- Pricing Policy: All quoted airport fares are fully inclusive of applicable airport pick-up & drop-off point charges. Out-of-area journeys £2.50/mile.
- Airport Waiting Policy: 45 minutes airport wait time; waiting charges apply after 45 minutes.
- Cancellation Policy: No cancellations allowed 24 hours before booking; extenuating circumstances require calling the Bookings Office.

## Local Central Bedfordshire Town Pages
${TOWN_PAGES.map(t => `- [${t.name} Taxi (${t.postcode})](${DOMAIN}/${t.slug}/): ${t.description}`).join('\n')}

## Fixed-Price UK Airport Transfer Pages
${AIRPORT_PAGES.map(a => `- [${a.name}](${DOMAIN}/${a.slug}/): ${a.description}`).join('\n')}

## Local Hospitality & Travel Partners
- [Central Bedfordshire Travel Guide & Partners](${DOMAIN}/partners/): Transfer times, rail station links, and partner link snippets for hotels, B&Bs, wedding venues, and community directories.
`;
fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt, 'utf8');
console.log('✅ Wrote public/llms.txt for AI search & citation discovery.');

// Build complete canonical sitemap.xml with all 17 UK pages
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${DOMAIN}/</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${DOMAIN}/assets/images/hero_car.jpg</image:loc>
      <image:title>Jo's Rural Cars — Central Bedfordshire Taxi &amp; UK Airport Transfers</image:title>
    </image:image>
    <image:image>
      <image:loc>${DOMAIN}/assets/images/logo.png</image:loc>
      <image:title>Jo's Rural Cars Official Logo</image:title>
    </image:image>
    <image:image>
      <image:loc>${DOMAIN}/assets/images/airport_luton.jpg</image:loc>
      <image:title>London Luton Airport (LTN) Fixed-Price Taxi Transfers</image:title>
    </image:image>
    <image:image>
      <image:loc>${DOMAIN}/assets/images/airport_heathrow.jpg</image:loc>
      <image:title>London Heathrow Airport (LHR) Fixed-Price Taxi Transfers</image:title>
    </image:image>
    <image:image>
      <image:loc>${DOMAIN}/assets/images/airport_stansted.jpg</image:loc>
      <image:title>London Stansted Airport (STN) Fixed-Price Taxi Transfers</image:title>
    </image:image>
    <image:image>
      <image:loc>${DOMAIN}/assets/images/airport_gatwick.jpg</image:loc>
      <image:title>London Gatwick Airport (LGW) Fixed-Price Taxi Transfers</image:title>
    </image:image>
    <image:image>
      <image:loc>${DOMAIN}/assets/images/airport_london_city.jpg</image:loc>
      <image:title>London City Airport (LCY) &amp; UK City Airports Taxi Transfers</image:title>
    </image:image>
  </url>
${allPages.map(p => `  <url>
    <loc>${DOMAIN}/${p.slug}/</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${p.kind === 'town' ? '0.9' : '0.85'}</priority>
  </url>`).join('\n')}
  <url>
    <loc>${DOMAIN}/partners/</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
`;

fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
console.log(`✅ Updated public/sitemap.xml with ${allPages.length + 2} canonical UK URLs.`);
