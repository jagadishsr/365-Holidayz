import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { HeroSheetSlideMedia, HolidayCategory } from '../../types';
import { GENERATED_ASSETS } from '../../data/stockImages';

const SLIDE_DURATION_MS = 6000;

interface HeroSlideMeta {
  id: string;
  holidayCategory: HolidayCategory;
  heading: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  loaderBackdrop: string;
}

const HERO_SLIDE_METADATA: HeroSlideMeta[] = [
  {
    id: 'slide-honeymoon',
    holidayCategory: 'Honeymoon',
    heading: 'INFINITE HORIZONS',
    subtitle: 'Boundless romance and ultimate privacy — secluded overwater villas and hidden island escapes.',
    ctaLabel: 'Explore Honeymoon',
    ctaLink: '/holiday-types/honeymoon',
    loaderBackdrop: GENERATED_ASSETS.maldivesLuxury
  },
  {
    id: 'slide-family',
    holidayCategory: 'Family & Group',
    heading: 'ALL-AGES ELEGANCE',
    subtitle: 'Sophisticated fun for every generation — from interconnected Bali suites to private Europe tours.',
    ctaLabel: 'Explore Family Holidays',
    ctaLink: '/holiday-types/family-group',
    loaderBackdrop: GENERATED_ASSETS.introSeAsia
  },
  {
    id: 'slide-adventure',
    holidayCategory: 'Adventure',
    heading: 'WILD & REFINED',
    subtitle: 'High-adrenaline meets five-star comfort — off the beaten path without leaving luxury behind.',
    ctaLabel: 'Explore Adventure',
    ctaLink: '/holiday-types/adventure',
    loaderBackdrop: GENERATED_ASSETS.kazakhstanAdventure
  },
  {
    id: 'slide-mice',
    holidayCategory: 'MICE & Corporate',
    heading: 'SUMMIT & SHORE',
    subtitle: 'Where high-level strategy meets coastal serenity — elevate your team where the boardroom meets the beach.',
    ctaLabel: 'Explore MICE Travel',
    ctaLink: '/holiday-types/mice-corporate',
    loaderBackdrop: GENERATED_ASSETS.maldivesLuxury
  },
  {
    id: 'slide-women-solo',
    holidayCategory: 'Women Solo',
    heading: 'THE LUMINOUS SOLO',
    subtitle: 'Fearless, elegant, and fully supported — our elite collection for the independent woman.',
    ctaLabel: 'Explore Luminous Solo',
    ctaLink: '/holiday-types/women-solo',
    loaderBackdrop: GENERATED_ASSETS.baliWellness
  },
  {
    id: 'slide-luxury',
    holidayCategory: 'Luxury Escapes',
    heading: 'LUXURY ESCAPES',
    subtitle: 'Bespoke curated luxury travel backed by three decades of global partnerships and insight.',
    ctaLabel: 'Explore Luxury Escapes',
    ctaLink: '/holiday-types/luxury-escapes',
    loaderBackdrop: GENERATED_ASSETS.swissHoneymoon
  },
  {
    id: 'slide-culture',
    holidayCategory: 'Culture & Heritage',
    heading: 'CULTURE & HERITAGE',
    subtitle: 'Walk sunlit Istanbul mosques, rose-red Petra canyons, and timeless Ceylon tea trails.',
    ctaLabel: 'Explore Culture & Heritage',
    ctaLink: '/holiday-types/culture-heritage',
    loaderBackdrop: GENERATED_ASSETS.uzbekistanCulture
  }
];

function parseYouTubeEmbed(url?: string): { id: string; embedUrl: string } | null {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  if (!match || !match[1]) return null;

  const id = match[1];
  const startMatch = trimmed.match(/[?&#](?:t|start)=(\d+)/i);
  const startParam = startMatch ? `&start=${startMatch[1]}` : '';
  const originParam =
    typeof window !== 'undefined' && window.location?.origin
      ? `&origin=${encodeURIComponent(window.location.origin)}`
      : '';

  const embedUrl = `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&rel=0&playsinline=1&loop=1&playlist=${id}&iv_load_policy=3&disablekb=1&fs=0&enablejsapi=1${originParam}${startParam}`;

  return { id, embedUrl };
}

function getRandomInitialSlideIndex(totalSlides: number): number {
  if (totalSlides <= 1) return 0;
  try {
    const lastIdxRaw = window.sessionStorage.getItem('365holidayz_hero_last_start');
    const lastIdx = lastIdxRaw !== null ? Number(lastIdxRaw) : -1;
    let picked = Math.floor(Math.random() * totalSlides);
    if (picked === lastIdx) {
      picked = (picked + 1 + Math.floor(Math.random() * (totalSlides - 1))) % totalSlides;
    }
    window.sessionStorage.setItem('365holidayz_hero_last_start', String(picked));
    return picked;
  } catch {
    return Math.floor(Math.random() * totalSlides);
  }
}

interface HeroSliderProps {
  heroMedia?: HeroSheetSlideMedia[];
  loading?: boolean;
}

export const HeroSlider: React.FC<HeroSliderProps> = ({ heroMedia = [], loading = false }) => {
  const slides = useMemo(() => {
    return HERO_SLIDE_METADATA.slice(0, Math.max(heroMedia.length, 0))
      .map((meta, idx) => {
        const media = heroMedia[idx];
        return {
          ...meta,
          videoUrl: media?.videoUrl,
          fallbackImageUrl: media?.fallbackImageUrl
        };
      })
      .filter((s) => Boolean(s.videoUrl || s.fallbackImageUrl));
  }, [heroMedia]);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [initializedStart, setInitializedStart] = useState(false);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [transitionKey, setTransitionKey] = useState(0);
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});
  const [playingVideos, setPlayingVideos] = useState<Record<string, boolean>>({});
  const fallbackTimersRef = useRef<Record<string, number>>({});

  // Pick a fresh random opening slide strictly once sheet slides are ready
  useEffect(() => {
    if (slides.length > 0 && !initializedStart) {
      setCurrentIndex(getRandomInitialSlideIndex(slides.length));
      setInitializedStart(true);
    } else if (slides.length > 0 && currentIndex >= slides.length) {
      setCurrentIndex(0);
    }
  }, [slides.length, initializedStart, currentIndex]);

  useEffect(() => {
    setFailedVideos({});
    setPlayingVideos({});
    Object.values(fallbackTimersRef.current).forEach((t) => window.clearTimeout(t));
    fallbackTimersRef.current = {};
  }, [heroMedia]);

  useEffect(() => {
    return () => {
      Object.values(fallbackTimersRef.current).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Listen to YouTube IFrame API postMessage events (playing state & error detection)
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (typeof event.origin !== 'string' || !event.origin.includes('youtube.com')) return;
      if (typeof event.data !== 'string') return;
      try {
        const payload = JSON.parse(event.data) as {
          event?: string;
          id?: string;
          info?: number | { playerState?: number };
        };
        const slideId = payload?.id;
        if (!slideId) return;

        if (payload.event === 'onError') {
          if (fallbackTimersRef.current[slideId]) {
            window.clearTimeout(fallbackTimersRef.current[slideId]);
          }
          setFailedVideos((prev) => ({ ...prev, [slideId]: true }));
          setPlayingVideos((prev) => ({ ...prev, [slideId]: false }));
          return;
        }

        const isNowPlaying =
          (payload.event === 'onStateChange' && payload.info === 1) ||
          (payload.event === 'infoDelivery' &&
            typeof payload.info === 'object' &&
            payload.info !== null &&
            payload.info.playerState === 1);

        if (isNowPlaying) {
          if (fallbackTimersRef.current[slideId]) {
            window.clearTimeout(fallbackTimersRef.current[slideId]);
          }
          setPlayingVideos((prev) => (prev[slideId] ? prev : { ...prev, [slideId]: true }));
        }
      } catch {
        // Ignore non-JSON postMessage frames
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const transitionTo = useCallback(
    (computeNext: (curr: number) => number) => {
      if (slides.length <= 1) return;
      setCurrentIndex((curr) => {
        const next = computeNext(curr);
        if (next !== curr) {
          setPrevIndex(curr);
        }
        return next;
      });
      setTransitionKey((k) => k + 1);
    },
    [slides.length]
  );

  useEffect(() => {
    if (prevIndex === null) return;
    const clearExit = window.setTimeout(() => setPrevIndex(null), 960);
    return () => window.clearTimeout(clearExit);
  }, [prevIndex, transitionKey]);

  const goNext = useCallback(() => {
    transitionTo((curr) => (curr + 1) % Math.max(slides.length, 1));
  }, [slides.length, transitionTo]);

  const goPrev = useCallback(() => {
    transitionTo((curr) => (curr - 1 + Math.max(slides.length, 1)) % Math.max(slides.length, 1));
  }, [slides.length, transitionTo]);

  const jumpToSlide = useCallback(
    (idx: number) => {
      transitionTo(() => idx);
    },
    [transitionTo]
  );

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(goNext, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [currentIndex, slides.length, goNext]);

  // Instant scenic tropical beach opening frame while Google Sheet & YouTube initialize
  if (slides.length === 0) {
    return (
      <section
        className="relative w-full h-[88vh] min-h-[600px] lg:h-[94vh] overflow-hidden bg-[#0F172A] text-white"
        aria-label="Signature Holiday Experiences"
      >
        <img
          src={GENERATED_ASSETS.maldivesLuxury}
          alt="Sunlit turquoise island beach horizon"
          className="absolute inset-0 w-full h-full object-cover animate-hero-mild-zoom"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/40 pointer-events-none" />
        <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-14 sm:pb-20">
          <div className="max-w-3xl space-y-5">
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[0.98] text-balance">
              {loading ? HERO_SLIDE_METADATA[0].heading : HERO_SLIDE_METADATA[0].heading}
            </h1>
            <p className="text-base sm:text-xl text-white/90 max-w-2xl leading-relaxed">
              {HERO_SLIDE_METADATA[0].subtitle}
            </p>
            <div className="pt-2">
              <Link
                to={HERO_SLIDE_METADATA[0].ctaLink}
                className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-white text-[#111827] hover:bg-[#D94E28] hover:text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors shadow-lg"
              >
                <span>{HERO_SLIDE_METADATA[0].ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const activeSlide = slides[currentIndex] || slides[0];
  const nextIndex = slides.length > 1 ? (currentIndex + 1) % slides.length : -1;

  return (
    <section
      className="relative w-full h-[88vh] min-h-[600px] lg:h-[94vh] overflow-hidden bg-[#0F172A] text-white"
      aria-label="Signature Holiday Experiences"
    >
      {slides.map((slide, idx) => {
        const isCurrent = idx === currentIndex;
        const isExiting = idx === prevIndex && !isCurrent;
        const isNext = idx === nextIndex && !isCurrent && !isExiting;

        // Pre-warm the next slide silently underneath (z-0) so YouTube is already playing when crossfading!
        const shouldMount = isCurrent || isExiting || isNext;
        const yt = parseYouTubeEmbed(slide.videoUrl);
        const isVideoFailed = Boolean(failedVideos[slide.id]) || !slide.videoUrl;
        const isVideoPlaying = Boolean(playingVideos[slide.id]) && !isVideoFailed;
        const canPlayYt = Boolean(yt) && !isVideoFailed;
        const canPlayMp4 = Boolean(slide.videoUrl) && !yt && !isVideoFailed;

        // Instant scenic backdrop shown as loader while video buffers (and as fallback if video fails)
        const backdropSrc = slide.fallbackImageUrl || slide.loaderBackdrop || GENERATED_ASSETS.maldivesLuxury;

        const zClass = isCurrent
          ? 'z-20 animate-hero-bounce-enter'
          : isExiting
            ? 'z-10 animate-hero-bounce-exit pointer-events-none'
            : isNext
              ? 'z-0 pointer-events-none'
              : 'opacity-0 -z-10 pointer-events-none';

        return (
          <div key={slide.id} className={`absolute inset-0 bg-[#0F172A] ${zClass}`}>
            {/* Immediate Scenic Beach / Nature Loader Frame (visible while video buffers & if video fails) */}
            <img
              src={backdropSrc}
              alt={slide.heading}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover animate-hero-mild-zoom transition-opacity duration-700 ${
                isVideoPlaying ? 'opacity-0' : 'opacity-100'
              }`}
            />

            {/* Primary Sheet YouTube Video Layer (fades in smoothly only once video begins playing, hiding YouTube's black loader) */}
            {canPlayYt && yt && shouldMount && (
              <div
                className={`absolute inset-0 overflow-hidden pointer-events-none transition-opacity duration-700 ease-out ${
                  isVideoPlaying ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <iframe
                  key={`${slide.id}-yt-${yt.id}`}
                  src={yt.embedUrl}
                  title={slide.heading}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  referrerPolicy="origin-when-cross-origin"
                  onLoad={(e) => {
                    try {
                      e.currentTarget.contentWindow?.postMessage(
                        JSON.stringify({ event: 'listening', id: slide.id, channel: 'widget' }),
                        '*'
                      );
                    } catch {
                      // Ignore cross-origin frame postMessage restrictions
                    }
                    // Safety reveal if browser suppresses YouTube postMessage infoDelivery
                    if (fallbackTimersRef.current[slide.id]) {
                      window.clearTimeout(fallbackTimersRef.current[slide.id]);
                    }
                    fallbackTimersRef.current[slide.id] = window.setTimeout(() => {
                      setPlayingVideos((prev) =>
                        prev[slide.id] ? prev : { ...prev, [slide.id]: true }
                      );
                    }, 1800);
                  }}
                  onError={() => {
                    if (fallbackTimersRef.current[slide.id]) {
                      window.clearTimeout(fallbackTimersRef.current[slide.id]);
                    }
                    setFailedVideos((prev) => ({
                      ...prev,
                      [slide.id]: true
                    }));
                  }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[177.78vh] min-w-full h-[56.25vw] min-h-full scale-[1.18] border-0 pointer-events-none"
                />
              </div>
            )}

            {/* Direct MP4 Fallback Stream if non-YouTube video URL is placed in sheet */}
            {canPlayMp4 && shouldMount && (
              <video
                key={`${slide.id}-${slide.videoUrl}`}
                src={slide.videoUrl}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                onPlaying={() =>
                  setPlayingVideos((prev) => (prev[slide.id] ? prev : { ...prev, [slide.id]: true }))
                }
                onError={() =>
                  setFailedVideos((prev) => ({
                    ...prev,
                    [slide.id]: true
                  }))
                }
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
                  isVideoPlaying ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/40 pointer-events-none" />
          </div>
        );
      })}

      {/* Clean Unobstructed Content */}
      <div className="relative z-30 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-14 sm:pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div
            key={`${activeSlide.id}-${transitionKey}`}
            className="max-w-3xl space-y-5 animate-hero-text-bounce"
          >
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[0.98] text-balance">
              {activeSlide.heading}
            </h1>

            <p className="text-base sm:text-xl text-white/90 font-normal leading-relaxed max-w-2xl">
              {activeSlide.subtitle}
            </p>

            <div className="pt-2">
              <Link
                to={activeSlide.ctaLink || '/destinations'}
                className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-white text-[#111827] hover:bg-[#D94E28] hover:text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors shadow-lg"
              >
                <span>{activeSlide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Unconventional Architectural Diamond Next / Previous Controls (No Titles) */}
          {slides.length > 1 && (
            <div className="flex items-center gap-5 self-start md:self-end pb-1">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="group relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center focus:outline-none cursor-pointer"
              >
                <span className="absolute inset-1.5 rotate-45 border border-white/45 bg-black/30 backdrop-blur-sm transition-all duration-300 group-hover:rotate-[135deg] group-hover:bg-[#D94E28] group-hover:border-[#D94E28] group-hover:scale-110 shadow-xl" />
                <span className="relative z-10 text-white transition-transform duration-300 group-hover:-translate-x-0.5">
                  <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
                </span>
              </button>

              <div className="flex items-center gap-1.5" aria-hidden="true">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => jumpToSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`transition-all duration-300 cursor-pointer ${
                      idx === currentIndex
                        ? 'w-6 h-2 bg-[#D94E28] -skew-x-12'
                        : 'w-2 h-2 bg-white/40 hover:bg-white/80 rotate-45'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="group relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center focus:outline-none cursor-pointer"
              >
                <span className="absolute inset-1.5 rotate-45 border border-white/60 bg-white/15 backdrop-blur-sm transition-all duration-300 group-hover:rotate-[135deg] group-hover:bg-[#D94E28] group-hover:border-[#D94E28] group-hover:scale-110 shadow-xl" />
                <span className="relative z-10 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                  <ChevronRight className="w-5 h-5 stroke-[2.2]" />
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
