/**
 * 365Holidayz & 365Eventz (A&N Global Hospitality Pvt. Ltd.)
 * Official Curated Specialty Programs from the 365Holidayz Corporate Brochure
 */

export interface StudentExpeditionTrack {
  title: string;
  summary: string;
}

export interface DomesticHorizonCircuit {
  id: string;
  state: string;
  subtitle: string;
  sights: string[];
  imageUrl: string;
}

export interface EventzCelebrationPillar {
  title: string;
  summary: string;
}

export const NEXTGEN_EXPEDITION_TRACKS: StudentExpeditionTrack[] = [
  {
    title: 'Historical Tours',
    summary: 'Living heritage sites, architectural corridors, and curated museum explorations.'
  },
  {
    title: 'Science & Nature Tours',
    summary: 'Hands-on biodiversity reserves, planetariums, ecological parks, and field learning.'
  },
  {
    title: 'Cultural Tours',
    summary: 'Immersive arts, culinary heritage, and regional traditions across India and abroad.'
  },
  {
    title: 'Industrial Tours',
    summary: 'Structured academic visits to technology hubs, manufacturing leaders, and research campuses.'
  }
];

export const GOLF_GETAWAY_DESTINATIONS: string[] = [
  'Vietnam',
  'Korea',
  'Indonesia',
  'China',
  'Taiwan',
  'Europe',
  'Japan',
  'Malaysia',
  'Australia'
];

export const HOMEBOUND_HORIZONS: DomesticHorizonCircuit[] = [
  {
    id: 'india-tamil-nadu',
    state: 'Tamil Nadu',
    subtitle: 'Dravidian Heritage & Misty Nilgiris',
    sights: ['Meenakshi Temple', 'Ooty Hills', 'Marina Beach', 'Shore Temple'],
    imageUrl:
      'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'india-kerala',
    state: 'Kerala',
    subtitle: 'Emerald Backwaters & Tea Highlands',
    sights: ['Alleppey Backwaters', 'Munnar Tea Gardens', 'Athirappilly Falls', 'Varkala Beach'],
    imageUrl:
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'india-karnataka',
    state: 'Karnataka',
    subtitle: 'Royal Palaces, Coffee Estates & Stone Heritage',
    sights: ['Mysore Palace', 'Hampi Ruins', 'Coorg Coffee Estates', 'Jog Falls'],
    imageUrl:
      'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'india-pondicherry',
    state: 'Pondicherry',
    subtitle: 'French Coastal Charm & Spiritual Serenity',
    sights: ['French Quarter', 'Auroville', 'Paradise Beach', 'Promenade'],
    imageUrl:
      'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'india-goa',
    state: 'Goa',
    subtitle: 'Sun-Drenched Coastlines & Heritage Forts',
    sights: ['Calangute Beach', 'Basilica of Bom Jesus', 'Aguada Fort', 'Dudhsagar Falls'],
    imageUrl:
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'india-kashmir',
    state: 'Kashmir',
    subtitle: 'Alpine Meadows, Lakes & Mughal Gardens',
    sights: ['Dal Lake & Shikaras', 'Gulmarg Gondola', 'Pahalgam Valleys', 'Shalimar Bagh'],
    imageUrl:
      'https://images.unsplash.com/photo-1566837945700-30057527ade0?auto=format&fit=crop&w=1200&q=80'
  }
];

export const EVENTZ_CELEBRATION_PILLARS: EventzCelebrationPillar[] = [
  {
    title: 'Joyful Birthdays',
    summary: 'Themed milestone celebrations styled with warmth, decor, and seamless hosting.'
  },
  {
    title: 'Exquisite Weddings',
    summary: 'Intimate ceremonies and destination weddings coordinated from hospitality to final farewell.'
  },
  {
    title: 'Corporate Product Launches',
    summary: 'High-impact brand unveilings with crisp staging, media production, and guest flow.'
  },
  {
    title: 'Premier Corporate Events',
    summary: 'Executive conferences, annual galas, and MICE gatherings backed by 25+ years of production craft.'
  }
];
