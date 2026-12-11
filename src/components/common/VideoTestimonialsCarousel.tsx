import React, { useState, useEffect, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Film,
  RefreshCw,
  Quote,
  ExternalLink
} from 'lucide-react';
import type { VideoTestimonialItem } from '../../types';

interface VideoTestimonialsCarouselProps {
  items: VideoTestimonialItem[];
  loading: boolean;
  onRefresh?: () => void;
}

function getYouTubeThumbUrl(videoId: string, useFallback: boolean): string {
  return useFallback
    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    : `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

export const VideoTestimonialsCarousel: React.FC<VideoTestimonialsCarouselProps> = ({
  items,
  loading,
  onRefresh
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbFallbacks, setThumbFallbacks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (activeIndex >= items.length && items.length > 0) {
      setActiveIndex(0);
    }
  }, [items.length, activeIndex]);

  const handlePrev = useCallback(() => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
    setIsPlaying(false);
  }, [items.length]);

  const handleNext = useCallback(() => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % items.length);
    setIsPlaying(false);
  }, [items.length]);

  const handleSelectSlide = (idx: number) => {
    setActiveIndex(idx);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (items.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [items.length, handlePrev, handleNext]);

  const activeVideo = items[activeIndex];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-8">
      {/* Section Header */}
      <div className="border-b border-[#E5E2DC] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D94E28] block">
            Video Testimonials
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#111827] tracking-tight text-balance">
            Voices From Our Travellers
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {items.length > 0 && (
            <span className="font-mono-tabular text-xs font-semibold text-[#6B7280]">
              {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
          )}
          {items.length > 1 && (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous video testimonial"
                className="w-9 h-9 rounded-full border border-[#E5E2DC] bg-white hover:bg-[#010048] hover:text-white hover:border-[#010048] text-[#111827] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next video testimonial"
                className="w-9 h-9 rounded-full border border-[#E5E2DC] bg-white hover:bg-[#010048] hover:text-white hover:border-[#010048] text-[#111827] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              title="Sync latest videos from Google Sheet"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E5E2DC] bg-white text-xs font-semibold text-[#111827] hover:bg-[#F3F1EC] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          )}
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && items.length === 0 ? (
        <div className="rounded-3xl overflow-hidden bg-[#010048] border border-[#E5E2DC] animate-pulse grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 aspect-[16/9] bg-white/10" />
          <div className="lg:col-span-4 p-8 space-y-4">
            <div className="h-4 w-24 bg-white/15 rounded" />
            <div className="h-8 w-3/4 bg-white/20 rounded" />
            <div className="h-4 w-full bg-white/10 rounded" />
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-[#E5E2DC] rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-start gap-5 max-w-2xl">
            <div className="w-14 h-14 rounded-2xl bg-[#010048] text-white flex items-center justify-center shrink-0">
              <Film className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111827]">
                Client Video Reels Syncing Soon
              </h3>
              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                Traveller video testimonials from recent departures will play right here automatically as links are added to our Google Sheet. Meanwhile, explore our recent traveller albums and guest stories below.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Editorial Cinema Stage */}
          <div className="bg-[#010048] text-white rounded-3xl overflow-hidden shadow-xl border border-[#010048] grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left 16:9 YouTube Video Frame */}
            <div className="lg:col-span-8 relative aspect-[16/9] bg-[#090B1A] overflow-hidden">
              {isPlaying ? (
                <iframe
                  key={activeVideo.videoId}
                  src={`https://www.youtube.com/embed/${activeVideo.videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  aria-label={`Play ${activeVideo.title}`}
                  className="group relative w-full h-full block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E28]"
                >
                  <img
                    src={getYouTubeThumbUrl(
                      activeVideo.videoId,
                      Boolean(thumbFallbacks[activeVideo.videoId])
                    )}
                    alt={activeVideo.title}
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (!thumbFallbacks[activeVideo.videoId]) {
                        setThumbFallbacks((prev) => ({ ...prev, [activeVideo.videoId]: true }));
                      }
                    }}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#010048]/80 via-black/20 to-black/15" />

                  {/* Sculpted Center Play Control */}
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                    <span className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                      <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#D94E28] group-hover:bg-white text-white group-hover:text-[#010048] shadow-2xl flex items-center justify-center transition-colors">
                        <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-1" />
                      </span>
                    </span>
                  </span>

                  {/* Subtle Bottom-Left Watch Prompt */}
                  <div className="absolute left-5 bottom-5 right-5 flex items-center justify-between text-white/90 text-xs font-semibold uppercase tracking-[0.18em]">
                    <span className="font-mono-tabular">
                      {activeVideo.slotLabel}
                    </span>
                    <span className="hidden sm:inline">Click to Play</span>
                  </div>
                </button>
              )}

              {/* Overlay Prev / Next Arrows for Multi-Video Navigation */}
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous video"
                    className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/55 hover:bg-[#D94E28] text-white backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next video"
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/55 hover:bg-[#D94E28] text-white backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Right Editorial Info Panel */}
            <div className="lg:col-span-4 p-7 sm:p-9 flex flex-col justify-between gap-6 bg-gradient-to-b from-[#010048] to-[#0B0A38]">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FDBA74]">
                  <span>{activeVideo.slotLabel}</span>
                  <span className="font-mono-tabular text-white/65">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                  </span>
                </div>

                <Quote className="w-8 h-8 text-[#D94E28] opacity-85" />

                <div className="space-y-2">
                  {activeVideo.testimonialBy ? (
                    <>
                      <span className="block text-xs uppercase tracking-[0.18em] text-white/65">
                        Testimonial By
                      </span>
                      <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                        {activeVideo.testimonialBy}
                      </h3>
                    </>
                  ) : (
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                      {activeVideo.title}
                    </h3>
                  )}

                  <p className="text-sm text-white/80 leading-relaxed pt-1">
                    {activeVideo.description ||
                      'Firsthand reflections and real moments shared from a 365Holidayz curated travel experience.'}
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-5 border-t border-white/15">
                <div className="flex flex-wrap items-center gap-3">
                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={() => setIsPlaying(true)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#D94E28] hover:bg-white hover:text-[#010048] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Watch Now</span>
                    </button>
                  )}
                  <a
                    href={activeVideo.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-full border border-white/25 text-white hover:bg-white hover:text-[#010048] text-xs font-semibold uppercase tracking-[0.12em] transition-colors whitespace-nowrap"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Progress Indicator Dots for Multi-Video Carousel */}
                {items.length > 1 && (
                  <div className="flex items-center gap-2 pt-1">
                    {items.map((vid, idx) => (
                      <button
                        key={vid.id}
                        type="button"
                        onClick={() => handleSelectSlide(idx)}
                        aria-label={`Jump to ${vid.title}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === activeIndex
                            ? 'w-8 bg-[#D94E28]'
                            : 'w-2.5 bg-white/30 hover:bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Horizontal Thumbnail Filmstrip Carousel when 2+ Videos Are Present */}
          {items.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
              {items.map((video, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => handleSelectSlide(idx)}
                    className={`group snap-start shrink-0 w-60 sm:w-64 text-left rounded-2xl overflow-hidden border transition-all cursor-pointer bg-white ${
                      isSelected
                        ? 'border-[#D94E28] ring-2 ring-[#D94E28]/25 shadow-md'
                        : 'border-[#E5E2DC] hover:border-[#010048]/45'
                    }`}
                  >
                    <div className="relative aspect-[16/9] bg-[#111827] overflow-hidden">
                      <img
                        src={getYouTubeThumbUrl(
                          video.videoId,
                          Boolean(thumbFallbacks[video.videoId])
                        )}
                        alt={video.title}
                        referrerPolicy="no-referrer"
                        onError={() => {
                          if (!thumbFallbacks[video.videoId]) {
                            setThumbFallbacks((prev) => ({ ...prev, [video.videoId]: true }));
                          }
                        }}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition-colors flex items-center justify-center">
                        <span
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-[#D94E28] text-white'
                              : 'bg-black/65 text-white group-hover:bg-[#D94E28]'
                          }`}
                        >
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </span>
                      </div>
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/70 text-white font-mono-tabular text-[10px] font-semibold">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="p-3.5 space-y-0.5">
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                        {video.testimonialBy ? 'Testimonial By' : video.slotLabel}
                      </span>
                      <p className="font-display text-sm font-bold text-[#010048] line-clamp-1">
                        {video.testimonialBy || video.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
