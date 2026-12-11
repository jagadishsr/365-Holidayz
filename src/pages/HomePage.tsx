import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Sparkles,
  ShieldCheck,
  Headphones,
  GraduationCap,
  Flag,
  MapPin
} from 'lucide-react';
import { HeroSlider } from '../components/home/HeroSlider';
import { DestinationCard } from '../components/cards/DestinationCard';
import { CTASection } from '../components/common/CTASection';
import { CURRENT_RUNNING_OFFER } from '../components/common/CurrentOfferModal';
import {
  CLIENT_ASSETS,
  GENERATED_ASSETS,
  HAPPY_CLIENT_STORIES,
  HOLIDAY_TYPE_STOCK_IMAGES,
  resolveAssetUrl
} from '../data/stockImages';
import { ELITE_COLLECTION, SIGNATURE_COLLECTIONS } from '../data/holidayTypes';
import {
  GOLF_GETAWAY_DESTINATIONS,
  HOMEBOUND_HORIZONS,
  NEXTGEN_EXPEDITION_TRACKS
} from '../data/brochurePrograms';
import { Destination, HeroSheetSlideMedia, Package } from '../types';
import {
  filterActivePackages,
  getPublishedDestinations
} from '../services/googleSheetsPackages';
import type { CustomEnquiryPreset } from '../App';

interface HomePageProps {
  packages: Package[];
  heroMedia?: HeroSheetSlideMedia[];
  sheetLoading?: boolean;
  onOpenEnquiry: () => void;
  onOpenCustomEnquiry?: (preset: CustomEnquiryPreset) => void;
  onOpenRunningOffer?: () => void;
}

const WHY_365_PILLARS = [
  {
    icon: Compass,
    accent: true,
    title: '30+ Years On-Ground Expertise',
    blurb:
      'Decades of firsthand international routing across Asia, Indian Ocean islands, the Middle East, Europe, and emerging destinations.'
  },
  {
    icon: Sparkles,
    accent: false,
    title: 'Handpicked Stays & Personal Pacing',
    blurb:
      'Every overwater villa, mountain lodge, and city stay is tailored around your party size, dining needs, and rhythm.'
  },
  {
    icon: ShieldCheck,
    accent: false,
    title: 'Transparent INR Pricing & Vetted Partners',
    blurb:
      'Direct partnerships with trusted local chauffeurs and guides with clear pricing free from hidden surprise surcharges.'
  },
  {
    icon: Headphones,
    accent: true,
    title: 'Dedicated Gate-to-Gate India Desk',
    blurb:
      'Seamless end-to-end trip coordination with responsive real-human concierge support across Ooty, Chennai, Bangalore, and Tirupati.'
  }
];

function getDestinationMeta(dest: Destination, activePackages: Package[]) {
  const matches = activePackages.filter(
    (p) =>
      p.destinationSlug === dest.slug ||
      p.destination.toLowerCase().includes(dest.name.toLowerCase())
  );
  if (matches.length === 0) return { priceLabel: undefined, count: 0 };

  const lowest = matches.reduce((min, pkg) => {
    const val = pkg.inrPrice || pkg.priceValue;
    return val > 0 && val < min ? val : min;
  }, Number.POSITIVE_INFINITY);

  const priceLabel =
    Number.isFinite(lowest) && lowest > 0
      ? `₹${Math.round(lowest).toLocaleString('en-IN')}`
      : undefined;

  return { priceLabel, count: matches.length };
}

export const HomePage: React.FC<HomePageProps> = ({
  packages,
  heroMedia,
  sheetLoading,
  onOpenEnquiry,
  onOpenCustomEnquiry,
  onOpenRunningOffer
}) => {
  const [showAllDestinations, setShowAllDestinations] = useState(false);
  const [selectedDomesticId, setSelectedDomesticId] = useState<string>(HOMEBOUND_HORIZONS[0].id);

  const activePackages = useMemo(() => filterActivePackages(packages), [packages]);
  const publishedDestinations = useMemo(
    () => getPublishedDestinations(activePackages),
    [activePackages]
  );

  const featuredDestinations = useMemo(() => {
    const preferredFeatured = publishedDestinations
      .filter((d) => d.isFeatured)
      .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99));
    if (preferredFeatured.length >= 8) return preferredFeatured.slice(0, 8);
    const remaining = publishedDestinations.filter(
      (d) => !preferredFeatured.some((f) => f.slug === d.slug)
    );
    return [...preferredFeatured, ...remaining].slice(0, 8);
  }, [publishedDestinations]);

  const additionalDestinations = useMemo(
    () =>
      publishedDestinations.filter(
        (d) => !featuredDestinations.some((f) => f.slug === d.slug)
      ),
    [publishedDestinations, featuredDestinations]
  );

  const activeDomesticCircuit =
    HOMEBOUND_HORIZONS.find((h) => h.id === selectedDomesticId) || HOMEBOUND_HORIZONS[0];

  const triggerProgramEnquiry = (preset: CustomEnquiryPreset) => {
    if (onOpenCustomEnquiry) {
      onOpenCustomEnquiry(preset);
    } else {
      onOpenEnquiry();
    }
  };

  return (
    <div className="bg-[#FAF9F6]">
      {/* A. Cinematic Hero Video Slider (Title, Subtitle & CTA Button Only) */}
      <HeroSlider heroMedia={heroMedia} loading={sheetLoading} />

      {/* A2. Current Running Offer Spotlight Strip (Re-opens Running Offer Poster Modal Anytime) */}
      {onOpenRunningOffer && (
        <section className="bg-[#010048] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <img
                src={resolveAssetUrl(CURRENT_RUNNING_OFFER.posterImage)}
                alt={CURRENT_RUNNING_OFFER.hotelTitle}
                className="w-12 h-14 rounded-lg object-cover border border-white/20 shrink-0 hidden sm:block"
              />
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FDBA74]">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Current Running Offer</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>{CURRENT_RUNNING_OFFER.travelWindow}</span>
                </div>
                <p className="font-display text-base sm:text-lg font-bold text-white truncate">
                  {CURRENT_RUNNING_OFFER.hotelTitle} &mdash; {CURRENT_RUNNING_OFFER.priceDisplay}{' '}
                  <span className="text-xs sm:text-sm font-normal text-white/80">
                    ({CURRENT_RUNNING_OFFER.durationAndPax} · {CURRENT_RUNNING_OFFER.sharingBasis})
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenRunningOffer}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#D94E28] hover:bg-white hover:text-[#010048] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <span>View Offer Poster</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* B. Intro Section with Southeast Asia Visual */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D94E28] block">
              365Holidayz &middot; {CLIENT_ASSETS.brandTagline}
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111827] leading-[1.04] text-balance">
              YOUR WORLD, EXPERTLY CURATED.
            </h2>
            <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed">
              Operated by <strong className="text-[#111827]">{CLIENT_ASSETS.parentCompany}</strong> and backed by over 30 years of international travel wisdom, we don&rsquo;t just book tickets&mdash;we design memories. Whether it&rsquo;s a private villa stay in the Maldives, a curated golf getaway, or a corporate retreat in Bali, every itinerary is crafted for seamless, soul-stirring travel.
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6B7280]">
              {CLIENT_ASSETS.brandSubtitle}
            </p>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-[#010048] hover:bg-[#D94E28] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors"
              >
                <span>Meet Our Founder &amp; Team</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#E8E4DC] shadow-sm">
              <img
                src={GENERATED_ASSETS.introSeAsia}
                alt="Limestone karst cliffs and longtail boat in Southeast Asia at sunset"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* C. Our Signature Collections & Elite Collection */}
      <section className="py-20 sm:py-28 bg-white border-t border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D94E28] block">
                Curated Travel Styles
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#111827] tracking-tight text-balance">
                OUR SIGNATURE COLLECTIONS
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                Four distinct ways to experience the world&mdash;each shaped around how you travel, celebrate, and reconnect.
              </p>
            </div>
            <Link
              to="/destinations"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#010048] hover:text-[#D94E28] transition-colors shrink-0"
            >
              <span>Browse All Destinations</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 4 Signature Collections (2x2 Editorial Grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {SIGNATURE_COLLECTIONS.map((col, idx) => (
              <Link
                key={col.id}
                to={`/holiday-types/${col.slug}`}
                className="group bg-[#FAF9F6] border border-[#E5E2DC] hover:border-[#010048]/35 rounded-2xl overflow-hidden flex flex-col transition-colors"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#E8E4DC]">
                  <img
                    src={HOLIDAY_TYPE_STOCK_IMAGES[col.id]}
                    alt={col.subtitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white space-y-1">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/85 font-mono-tabular">
                      <span>{String(idx + 1).padStart(2, '0')}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span>{col.title}</span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                      {col.collectionName}
                    </h3>
                  </div>
                </div>

                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    {col.vibe && (
                      <p className="text-xs sm:text-sm font-semibold text-[#010048] italic">
                        The Vibe &mdash; {col.vibe}
                      </p>
                    )}
                    <p className="text-sm text-[#4B5563] leading-relaxed">
                      {col.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E5E2DC] flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em] text-[#D94E28] group-hover:text-[#010048] transition-colors">
                    <span>Explore {col.collectionName}</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Our Elite Collection: The Luminous Solo */}
          {ELITE_COLLECTION && (
            <div className="bg-[#010048] text-white rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-full overflow-hidden bg-[#111827]">
                <img
                  src={HOLIDAY_TYPE_STOCK_IMAGES[ELITE_COLLECTION.id]}
                  alt={ELITE_COLLECTION.subtitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#010048]/80 via-transparent to-black/20 lg:bg-gradient-to-r lg:from-transparent lg:to-[#010048]/40" />
              </div>

              <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 space-y-6 flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FDBA74]">
                  <span>Our Elite Collection</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>Women&rsquo;s Solo Travel</span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                    {ELITE_COLLECTION.collectionName}
                  </h3>
                  {ELITE_COLLECTION.vibe && (
                    <p className="text-sm sm:text-base text-white/85 italic">
                      The Vibe: {ELITE_COLLECTION.vibe}
                    </p>
                  )}
                </div>

                <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                  {ELITE_COLLECTION.description} We believe solo travel shouldn&rsquo;t mean being alone&mdash;it means being free. Step into your light. The world is waiting.
                </p>

                {ELITE_COLLECTION.whyChooseUs && (
                  <ul className="space-y-3 pt-2 border-t border-white/15">
                    {ELITE_COLLECTION.whyChooseUs.map((item) => (
                      <li key={item.title} className="flex items-start gap-3 text-xs sm:text-sm text-white/90">
                        <Check className="w-4 h-4 text-[#FDBA74] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-white">{item.title}:</strong> {item.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pt-2">
                  <Link
                    to={`/holiday-types/${ELITE_COLLECTION.slug}`}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#010048] hover:bg-[#D94E28] hover:text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
                  >
                    <span>Explore The Luminous Solo</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* D. Why 365Holidayz? — 4 Bold Pillars in 2x2 Grid with 3D Icons */}
      <section className="py-20 sm:py-28 bg-[#F3F1EC] border-y border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-3xl space-y-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D94E28] block">
              Why 365Holidayz
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#111827] tracking-tight">
              Bigger Care. Simpler Planning.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {WHY_365_PILLARS.map((pillar) => {
              const IconComponent = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-white rounded-3xl p-8 sm:p-10 border border-[#E5E2DC] flex items-start gap-6 sm:gap-7 shadow-xs hover:border-[#010048]/30 transition-colors"
                >
                  {/* Sculpted 3D Icon Container */}
                  <div
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl shrink-0 flex items-center justify-center ${
                      pillar.accent
                        ? 'icon-3d-badge-accent text-white'
                        : 'icon-3d-badge text-[#010048]'
                    }`}
                  >
                    <IconComponent className="w-8 h-8 sm:w-9 sm:h-9 stroke-[1.9]" />
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] leading-tight">
                      {pillar.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                      {pillar.blurb}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. Featured Destinations (Live from Google Sheet) */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D94E28] block">
              Curated Geography
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#111827] tracking-tight">
              FEATURED DESTINATIONS
            </h2>
          </div>

          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#010048] hover:text-[#D94E28] transition-colors shrink-0"
          >
            <span>Explore All Regions</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredDestinations.map((dest) => {
            const { priceLabel, count } = getDestinationMeta(dest, activePackages);
            return (
              <DestinationCard
                key={dest.id}
                destination={dest}
                startingPrice={priceLabel}
                packageCount={count}
              />
            );
          })}
        </div>

        {showAllDestinations && additionalDestinations.length > 0 && (
          <div className="pt-4 space-y-6">
            <div className="border-t border-[#E5E2DC] pt-8">
              <h3 className="font-display text-xl font-bold text-[#111827]">
                More Curated Destinations
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {additionalDestinations.map((dest) => {
                const { priceLabel, count } = getDestinationMeta(dest, activePackages);
                return (
                  <DestinationCard
                    key={dest.id}
                    destination={dest}
                    startingPrice={priceLabel}
                    packageCount={count}
                  />
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAllDestinations((prev) => !prev)}
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full border border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-white text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
          >
            <span>{showAllDestinations ? 'SHOW FEWER DESTINATIONS' : 'MORE DESTINATIONS'}</span>
            {showAllDestinations ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </section>

      {/* F. Specialty Journeys from Official Brochure: NextGen Expeditions, Golf Getaways & Homebound Horizons */}
      <section className="py-20 sm:py-28 bg-[#F3F1EC] border-t border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Top 2-Column Editorial Spotlight: NextGen Expeditions + Tee Off in Paradise */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* NextGen Expeditions (Student Tours) */}
            <article className="bg-white border border-[#E5E2DC] rounded-3xl p-8 sm:p-10 flex flex-col justify-between space-y-7">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D94E28]">
                    NextGen Expeditions &middot; Student Travel
                  </span>
                  <div className="w-11 h-11 rounded-xl bg-[#FAF9F6] border border-[#E5E2DC] text-[#010048] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#111827] tracking-tight text-balance">
                    Bold Journeys. Next-Gen Horizons.
                  </h2>
                  <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                    The ultimate student journey starts here&mdash;supervised, safety-first educational itineraries crafted for schools, colleges, and university delegations.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {NEXTGEN_EXPEDITION_TRACKS.map((track) => (
                    <div
                      key={track.title}
                      className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E2DC] space-y-1"
                    >
                      <h3 className="font-display text-sm font-bold text-[#010048]">
                        {track.title}
                      </h3>
                      <p className="text-xs text-[#4B5563] leading-relaxed">{track.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E2DC]">
                <button
                  type="button"
                  onClick={() =>
                    triggerProgramEnquiry({
                      id: 'program-nextgen-expeditions',
                      title: 'NextGen Expeditions — Student Educational Tour',
                      price: 'Custom Group Quote',
                      destination: 'India & International',
                      holidayType: 'Family & Group'
                    })
                  }
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#010048] hover:bg-[#D94E28] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  <span>Plan a Student Expedition</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>

            {/* "Tee" Off in Paradise — Curated Golf Getaways */}
            <article className="bg-[#010048] text-white rounded-3xl p-8 sm:p-10 flex flex-col justify-between space-y-7">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FDBA74]">
                    Curated Golf Getaways
                  </span>
                  <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 text-[#FDBA74] flex items-center justify-center shrink-0">
                    <Flag className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight text-balance">
                    &ldquo;Tee&rdquo; Off in Paradise
                  </h2>
                  <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                    Championship fairways, guaranteed tee times, golf-bag transfers, and resort hospitality across nine premier international golfing destinations.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-2">
                  {GOLF_GETAWAY_DESTINATIONS.map((country) => (
                    <div
                      key={country}
                      className="px-3.5 py-2.5 rounded-xl bg-white/8 border border-white/12 text-xs sm:text-sm font-semibold text-white text-center"
                    >
                      {country}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/15">
                <button
                  type="button"
                  onClick={() =>
                    triggerProgramEnquiry({
                      id: 'program-golf-getaways',
                      title: '"Tee" Off in Paradise — Curated Golf Getaway',
                      price: 'Bespoke Golf Package',
                      destination: 'Malaysia / Vietnam / Japan',
                      holidayType: 'Luxury Escapes'
                    })
                  }
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-white text-[#010048] hover:bg-[#D94E28] hover:text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  <span>Enquire Golf Getaways</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          </div>

          {/* Homebound Horizons — Domestic India Showcase */}
          <div className="bg-white border border-[#E5E2DC] rounded-3xl overflow-hidden p-6 sm:p-10 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E5E2DC] pb-6">
              <div className="space-y-2 max-w-2xl">
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D94E28] block">
                  Homebound Horizons &middot; Domestic India
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#111827] tracking-tight">
                  Close to Home, Beyond Ordinary
                </h2>
                <p className="text-sm sm:text-base text-[#4B5563]">
                  Handcrafted Indian circuits blending heritage sanctuaries, misty hills, backwaters, and coastlines with the same concierge rigor as our overseas journeys.
                </p>
              </div>

              {/* Interactive State Selector Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                {HOMEBOUND_HORIZONS.map((circuit) => (
                  <button
                    key={circuit.id}
                    type="button"
                    onClick={() => setSelectedDomesticId(circuit.id)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                      circuit.id === activeDomesticCircuit.id
                        ? 'bg-[#010048] text-white border-[#010048]'
                        : 'bg-[#FAF9F6] text-[#4B5563] border-[#E5E2DC] hover:border-[#010048]/40 hover:text-[#111827]'
                    }`}
                  >
                    {circuit.state}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 aspect-[16/10] rounded-2xl overflow-hidden bg-[#E8E4DC]">
                <img
                  key={activeDomesticCircuit.id}
                  src={activeDomesticCircuit.imageUrl}
                  alt={`${activeDomesticCircuit.state} — ${activeDomesticCircuit.subtitle}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#D94E28]">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Featured Indian Circuit</span>
                  </span>
                  <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#010048]">
                    {activeDomesticCircuit.state}
                  </h3>
                  <p className="text-sm sm:text-base text-[#4B5563]">
                    {activeDomesticCircuit.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {activeDomesticCircuit.sights.map((sight) => (
                    <div
                      key={sight}
                      className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E5E2DC] text-sm font-semibold text-[#111827]"
                    >
                      <Check className="w-4 h-4 text-[#D94E28] shrink-0" />
                      <span>{sight}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerProgramEnquiry({
                        id: activeDomesticCircuit.id,
                        title: `Homebound Horizons — ${activeDomesticCircuit.state} (${activeDomesticCircuit.sights.join(', ')})`,
                        price: 'Custom Domestic Quote',
                        destination: `${activeDomesticCircuit.state}, India`,
                        holidayType: 'Family & Group'
                      })
                    }
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#D94E28] hover:bg-[#010048] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  >
                    <span>Plan {activeDomesticCircuit.state} Journey</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* G. Happy Clients Experiences (Generic Tour Photography & Guest Shares) */}
      <section className="py-20 sm:py-28 bg-white border-t border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D94E28] block">
                Traveller Stories &amp; Video Testimonials
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#111827] tracking-tight">
                HAPPY CLIENTS
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563]">
                Real moments, video testimonials, and experiences shared by families, couples, and groups travelling across our circuits.
              </p>
            </div>

            <Link
              to="/happy-clients"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#010048] hover:bg-[#D94E28] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors shrink-0"
            >
              <span>Watch Testimonials &amp; Stories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HAPPY_CLIENT_STORIES.map((story) => (
              <article
                key={story.id}
                className="rounded-2xl overflow-hidden border border-[#E5E2DC] bg-[#FAF9F6] flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E8E4DC]">
                  <img
                    src={story.image}
                    alt={`${story.traveller} in ${story.destination}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <p className="text-sm sm:text-base text-[#111827] leading-relaxed">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                  <div className="pt-4 border-t border-[#E5E2DC] space-y-0.5">
                    <p className="font-display text-sm font-bold text-[#010048]">
                      {story.traveller}
                    </p>
                    <p className="text-xs font-medium text-[#6B7280]">
                      {story.destination} &middot; {story.duration}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* H. Final CTA Band */}
      <CTASection onOpenEnquiry={onOpenEnquiry} />
    </div>
  );
};
