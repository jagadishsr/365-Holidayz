/**
 * 365Holidayz - Signature Collections, Elite Collection & Holiday Categories Dataset
 * Synchronized with official 365Holidayz Company Profile.
 */

import { HolidayType } from '../types';

export const ALL_HOLIDAY_TYPES: HolidayType[] = [
  {
    id: 'ht-honeymoon',
    slug: 'honeymoon',
    collectionName: 'Infinite Horizons',
    vibe: 'Boundless romance and ultimate privacy.',
    title: 'Honeymoon',
    subtitle: 'Infinite Horizons | Honeymoon Travel',
    badge: 'Signature Collection · 01',
    description:
      'Where the sea meets the sky and your new life begins. Infinite Horizons is our premier collection of secluded overwater villas and hidden island escapes. Backed by three decades of romance planning, we curate every sunset dinner and private excursion to ensure your first journey together is as limitless as your love.',
    suitableTraveller:
      'Couples, newlyweds, and anniversary celebrants seeking boundless romance, hidden island sanctuaries, and ultimate privacy.',
    signatureExperiences: [
      'Secluded overwater villas and private lagoon suites in the Maldives',
      'Curated sunset dinners and private island excursions for two',
      'Scenic alpine rail departures and boutique coastal hideaways',
      'Unhurried romantic pacing backed by three decades of expertise'
    ],
    recommendedDestinations: ['Maldives', 'Indonesia – Bali', 'Seychelles', 'Mauritius', 'Thailand – Krabi & Phuket'],
    imageSubject: 'Secluded overwater lagoon hammock and turquoise Maldives horizon for honeymooners',
    accentQuote: 'Where the sea meets the sky and your new life begins.'
  },
  {
    id: 'ht-family-group',
    slug: 'family-group',
    collectionName: 'All-Ages Elegance',
    vibe: 'Sophisticated fun for every generation.',
    title: 'Family & Group',
    subtitle: 'All-Ages Elegance | Family & Group Travel',
    badge: 'Signature Collection · 02',
    description:
      'Travel that delights the children and indulges the adults. All-Ages Elegance redefines the family holiday by balancing adventure with effortless luxury. From interconnected suites in Bali to private guided tours in Europe, we handle the logistics so you can focus on building a multi-generational legacy of memories.',
    suitableTraveller:
      'Multi-generational families and private groups looking for effortless logistics, spacious suites, and memorable shared experiences.',
    signatureExperiences: [
      'Interconnected private suites and family-friendly resort villas in Bali & islands',
      'Private guided tours across Europe, Singapore, and Southeast Asia',
      'Dedicated private air-conditioned transfers and vetted local hosts',
      'Tailored dining arrangements so every generation travels in comfort'
    ],
    recommendedDestinations: ['Indonesia – Bali', 'Singapore', 'Malaysia – Langkawi', 'Vietnam – Phu Quoc', 'Europe'],
    imageSubject: 'Multi-generational family enjoying sunlit tropical coastline together',
    accentQuote: 'Travel that delights the children and indulges the adults.'
  },
  {
    id: 'ht-adventure',
    slug: 'adventure',
    collectionName: 'Wild & Refined',
    vibe: 'High-adrenaline meets five-star comfort.',
    title: 'Adventure',
    subtitle: 'Wild & Refined | Adventure Travel',
    badge: 'Signature Collection · 03',
    description:
      'For the soul that seeks the thrill but demands the finest. Wild & Refined takes you off the beaten path without leaving luxury behind. Whether it’s a private safari in Africa or trekking the peaks of Thailand, we pair rugged, authentic experiences with the world’s most elite accommodations. Adventure, elevated.',
    suitableTraveller:
      'Explorers and thrill-seekers who want rugged, authentic outdoor discovery paired with five-star hospitality.',
    signatureExperiences: [
      'Private wildlife safaris and off-the-beaten-path mountain expeditions',
      'Trekking Thailand’s lush northern peaks, white-water rafting & island trails',
      '4x4 desert expeditions in Wadi Rum and Caucasus highlands in Georgia & Azerbaijan',
      'Handpicked five-star lodges and boutique retreats at the end of every trail'
    ],
    recommendedDestinations: ['Thailand – Krabi & Phuket', 'Georgia', 'Azerbaijan', 'Jordan', 'Sultanate of Oman'],
    imageSubject: 'Guided white-water adventure and mountain trekking paired with five-star retreats',
    accentQuote: 'High-adrenaline meets five-star comfort. Adventure, elevated.'
  },
  {
    id: 'ht-mice-corporate',
    slug: 'mice-corporate',
    collectionName: 'Summit & Shore',
    vibe: 'Professional breakthrough in a paradise setting.',
    title: 'MICE & Corporate',
    subtitle: 'Summit & Shore | MICE Travel',
    badge: 'Signature Collection · 04',
    description:
      'Where high-level strategy meets coastal serenity. Summit & Shore is our signature framework for corporate retreats, conferences, and incentive travel. We transform business agendas into inspiring experiences, providing the perfect backdrop for leadership, networking, and celebration. Elevate your team’s vision where the boardroom meets the beach.',
    suitableTraveller:
      'Executive leadership teams, corporate groups, conference organisers, and incentive delegations seeking seamless event and travel execution.',
    signatureExperiences: [
      'Curated executive retreats and coastal conferences in Bali, Dubai, and Bahrain',
      'End-to-end event management in partnership with our sister venture 365Eventz',
      'Professional corporate gala coverage and film production via K7photography',
      'Group flight coordination, VIP transfers, team-building excursions, and gala dinners'
    ],
    recommendedDestinations: ['Indonesia – Bali', 'Dubai & UAE', 'Kingdom of Bahrain', 'Singapore', 'Malaysia – Langkawi'],
    imageSubject: 'Executive corporate travellers arriving for an international summit and coastal retreat',
    accentQuote: 'Elevate your team’s vision where the boardroom meets the beach.'
  },
  {
    id: 'ht-women-solo',
    slug: 'women-solo',
    collectionName: 'The Luminous Solo',
    isElite: true,
    vibe: 'Fearless, Elegant, and Fully Supported.',
    title: 'Women Solo',
    subtitle: "The Luminous Solo | Women's Solo Travel",
    badge: 'Our Elite Collection',
    description:
      'A journey of self-discovery, designed with the precision of 30 years of global expertise. The Luminous Solo is our elite collection of safe, sophisticated, and deeply enriching escapes for the independent woman.',
    extendedStory: [
      'We believe solo travel shouldn’t mean being alone—it means being free. From hand-picked boutique stays to private, vetted guides, we handle every detail so you can focus on your own luminous glow.',
      'Whether you’re seeking a meditative retreat or a vibrant city escape, travel with the confidence that an expert is watching over every step of your journey. Step into your light. The world is waiting.'
    ],
    whyChooseUs: [
      {
        title: 'Vetted Safety',
        detail: 'Backed by 30 years of safe international travel expertise, verified properties, and trusted local partners.'
      },
      {
        title: 'The "Business-Leisure" Twist',
        detail: 'Ideal for the modern woman entrepreneur or professional looking to recharge seamlessly between ventures.'
      },
      {
        title: 'The "Solo, Not Alone" Promise',
        detail: '24/7 support so you have a dedicated virtual concierge from 365Holidayz at your fingertips throughout the trip.'
      }
    ],
    suitableTraveller:
      'Independent women and entrepreneurs seeking fearless, elegant, and deeply enriching international escapes with full 24/7 support.',
    signatureExperiences: [
      'Hand-picked boutique stays in safe, inspiring destinations from Vietnam to Bali',
      'Private, vetted local guides and curated small-group camaraderie when desired',
      'Seamless "Business-Leisure" escapes designed to recharge between ventures',
      '24/7 virtual concierge support from the 365Holidayz India desk throughout your journey'
    ],
    recommendedDestinations: ['Vietnam – Phu Quoc', 'Indonesia – Bali', 'Malaysia – Langkawi', 'Singapore', 'Georgia'],
    imageSubject: 'Independent woman traveller walking across Da Nang Golden Bridge surrounded by mountain clouds',
    accentQuote: "Solo travel shouldn't mean being alone—it means being free. Step into your light."
  },
  {
    id: 'ht-luxury-escapes',
    slug: 'luxury-escapes',
    title: 'Luxury Escapes',
    subtitle: 'Discreet Splendour',
    badge: 'Handpicked Sanctuaries',
    description:
      'Exclusive Maldives infinity pool villas, private yacht charters, iconic European alpine retreats, and quiet concierge care from gate to gate.',
    suitableTraveller:
      'Discerning travellers who prioritize architecture, calm privacy, and elevated personal attention.',
    signatureExperiences: [
      'Overwater infinity villas framed by coral reefs in the Maldives',
      'Private granite beach sanctuaries and lagoon cruises in Seychelles & Mauritius',
      'Private VIP airport meet-and-assist and luxury sedan transfers',
      'Curated stays handpicked across 30+ years of global partnerships'
    ],
    recommendedDestinations: ['Maldives', 'Seychelles', 'Mauritius', 'Dubai & UAE', 'Switzerland'],
    imageSubject: 'Exclusive Maldives villa infinity pool and turquoise Indian Ocean lagoon',
    accentQuote: 'Discreet luxury that whispers rather than shouts.'
  },
  {
    id: 'ht-wellness-retreats',
    slug: 'wellness-retreats',
    title: 'Wellness & Retreats',
    subtitle: 'Restorative Sanctuary Living',
    badge: 'Mindful Restoration',
    description:
      'Unhurried tropical retreats nestled in Balinese jungle valleys, Sri Lankan Ayurvedic estates, and tranquil coastal sanctuaries built for genuine renewal.',
    suitableTraveller:
      'Travellers seeking deep rest, holistic movement, nature immersion, and digital quiet.',
    signatureExperiences: [
      'Morning yoga and breathwork pavilions overlooking Ubud lotus ponds',
      'Traditional Balinese botanical therapies and Ayurvedic consultations',
      'Farm-to-table tropical dining in peaceful botanical estates',
      'Gentle sound-bath evenings away from busy tourist crowds'
    ],
    recommendedDestinations: ['Indonesia – Bali', 'Sri Lanka', 'Thailand – Krabi & Phuket', 'Maldives'],
    imageSubject: 'Peaceful tropical wellness pavilion surrounded by lush Balinese jungle foliage and lotus pond',
    accentQuote: 'Return home not exhausted from sightseeing, but deeply restored.'
  },
  {
    id: 'ht-culture-heritage',
    slug: 'culture-heritage',
    title: 'Culture & Heritage',
    subtitle: 'Living History & Architecture',
    badge: 'Silk Road & Ancient Worlds',
    description:
      'Walk sunlit historic squares in Old Baku and Tbilisi, trace Petra’s carved sandstone canyons, and explore Istanbul’s timeless domes.',
    suitableTraveller:
      'History enthusiasts, architects, and cultural travellers moved by craftsmanship and ancient routes.',
    signatureExperiences: [
      'Guided architectural walks through Old Baku and Tbilisi historic quarters',
      'Private visits across Istanbul’s Sultanahmet domes and Princes’ Islands',
      'Daybreak entry through the Siq canyon into Jordan’s Petra Treasury',
      'Ancient fortresses, royal trails, and Ceylon heritage in Sri Lanka'
    ],
    recommendedDestinations: ['Istanbul & Turkey', 'Jordan', 'Georgia', 'Azerbaijan', 'Sri Lanka'],
    imageSubject: 'Travellers exploring historic stone courtyards and domes across Istanbul and Petra',
    accentQuote: 'Stories written in sandstone, mosaic tile, and living local tradition.'
  }
];

export const SIGNATURE_COLLECTIONS = ALL_HOLIDAY_TYPES.filter(
  (ht) => Boolean(ht.collectionName) && !ht.isElite
);

export const ELITE_COLLECTION = ALL_HOLIDAY_TYPES.find((ht) => ht.isElite);
