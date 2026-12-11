import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Play, Film, RefreshCw } from 'lucide-react';
import type { VideoTestimonialItem } from '../../types';

interface VideoTestimonialsCarouselProps {
  items: VideoTestimonialItem[];
  loading: boolean;
  onRefresh?: () => void;
}

export const VideoTestimonialsCarousel: React.FC<VideoTestimonialsCarouselProps> = ({
  items,
  loading,
  onRefresh
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (activeIndex >= items.length && items.length > 0) {
      setActiveIndex(0);
    }
  }, [items.length, activeIndex]);

  const handlePrev = () => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
    setIsPlaying(false);
  };

  const handleNext = () => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % items.length);
    setIsPlaying(false);
  };

  const handleSelectSlide = (idx: number) => {
    setActiveIndex(idx);
    setIsPlaying(false);
  };

  const activeVideo = items[activeIndex];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-8">
      {/* Section Header */}
      <div className="border-b border-[#E5E2DC] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D94E28] block">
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
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              title="Refresh video testimonials"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E5E2DC] bg-white text-xs font-semibold text-[#111827] hover:bg-[#F3F1EC] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          )}
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && items.length === 0 ? (
        <div className="rounded-3xl overflow-hidden bg-white border border-[#E5E2DC] animate-pulse">
          <div className="aspect-[16/9] max-h-[520px] w-full bg-[#EAE6DF]" />
          <div className="p-6 sm:p-8 space-y-3">
            <div className="h-6 w-1/3 bg-[#EAE6DF] rounded" />
            <div className="h-4 w-2/3 bg-[#F1EDE7] rounded" />
          </div>
        </div>
      ) : items.length === 0 ? (
        /* Graceful Ready State when "videos" sheet tab has not been populated yet */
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
                Traveller video testimonials from recent international departures will play right here as soon as links are published to our video showcase. Meanwhile, explore our recent traveller albums and guest stories below.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Primary Video Stage */}
          <div className="bg-white border border-[#E5E2DC] rounded-3xl overflow-hidden shadow-xs">
            <div className="relative aspect-[16/9] max-h-[560px] w-full bg-[#0F172A] overflow-hidden">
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
                  aria-label={`Play video testimonial: ${activeVideo.title}`}
                  className="group relative w-full h-full block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E28]"
                >
                  <img
                    src={`https://img.youtube.com/vi/${activeVideo.videoId}/hqdefault.jpg`}
                    alt={activeVideo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/20" />

                  {/* Play Button */}
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-18 h-18 sm:w-22 sm:h-22 rounded-full bg-[#D94E28] group-hover:bg-white text-white group-hover:text-[#010048] shadow-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-105">
                    <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80 block mb-1">
                      {activeVideo.slotLabel} &middot; Watch Client Story
                    </span>
                    <p className="font-display text-xl sm:text-3xl font-extrabold tracking-tight">
                      {activeVideo.title}
                    </p>
                  </div>
                </button>
              )}

              {/* Carousel Prev / Next Arrows */}
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous video testimonial"
                    className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/60 hover:bg-[#D94E28] text-white backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next video testimonial"
                    className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/60 hover:bg-[#D94E28] text-white backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Caption & Controls Bar */}
            <div className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#6B7280] font-mono-tabular">
                  <span>{String(activeIndex + 1).padStart(2, '0')}</span>
                  <span aria-hidden="true">&middot;</span>
                  <span className="uppercase tracking-[0.14em]">{activeVideo.slotLabel}</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#010048]">
                  {activeVideo.title}
                </h3>
                {activeVideo.description && (
                  <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                    {activeVideo.description}
                  </p>
                )}
              </div>

              {!isPlaying && (
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#010048] hover:bg-[#D94E28] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play Video</span>
                </button>
              )}
            </div>
          </div>

          {/* Thumbnail Carousel Strip when 2+ Videos Exist */}
          {items.length > 1 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {items.map((video, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => handleSelectSlide(idx)}
                    className={`group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer bg-white ${
                      isSelected
                        ? 'border-[#D94E28] ring-2 ring-[#D94E28]/20'
                        : 'border-[#E5E2DC] hover:border-[#010048]/40'
                    }`}
                  >
                    <div className="relative aspect-[16/9] bg-[#111827] overflow-hidden">
                      <img
                        src={`https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg`}
                        alt={video.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition-colors flex items-center justify-center">
                        <span
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-[#D94E28] text-white'
                              : 'bg-black/65 text-white group-hover:bg-[#D94E28]'
                          }`}
                        >
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </span>
                      </div>
                    </div>
                    <div className="p-3.5 space-y-0.5">
                      <span className="block text-[10px] font-mono-tabular font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                        {String(idx + 1).padStart(2, '0')} &middot; {video.slotLabel}
                      </span>
                      <p className="font-display text-sm font-bold text-[#111827] line-clamp-1">
                        {video.title}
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
