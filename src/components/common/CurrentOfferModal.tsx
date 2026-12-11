import React, { useEffect } from 'react';
import { X, Check, Calendar, Users, Sparkles, MessageCircle, ArrowRight } from 'lucide-react';
import { CLIENT_ASSETS, resolveAssetUrl } from '../../data/stockImages';

export interface RunningOfferSpotlight {
  id: string;
  country: string;
  hotelTitle: string;
  location: string;
  durationAndPax: string;
  travelWindow: string;
  priceDisplay: string;
  sharingBasis: string;
  posterImage: string;
  inclusions: string[];
  exclusion: string;
}

export const CURRENT_RUNNING_OFFER: RunningOfferSpotlight = {
  id: 'offer-shangri-la-kota-kinabalu-2026',
  country: 'Malaysia',
  hotelTitle: 'Shangri-La Rasa Ria Hotel, Kota Kinabalu',
  location: 'Kota Kinabalu · Sabah, Malaysia',
  durationAndPax: '04 Nights · 02 Pax',
  travelWindow: 'Nov – Dec 2026',
  priceDisplay: 'USD 699/-',
  sharingBasis: 'Per Pax · Twin Sharing',
  posterImage: './assets/aistudio/image_9991ab07.png',
  inclusions: [
    'Mount Kinabalu & Poring Hot Spring Tour',
    'Manukan Island Hopping',
    'Mari Mari Cultural Village & Kota Kinabalu City Tour',
    'Private Return Airport & Tour Transfers (APT / KK / APT)'
  ],
  exclusion: 'Tourism Tax'
};

interface CurrentOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnquireOffer: (offer: RunningOfferSpotlight) => void;
}

export const CurrentOfferModal: React.FC<CurrentOfferModalProps> = ({
  isOpen,
  onClose,
  onEnquireOffer
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const offer = CURRENT_RUNNING_OFFER;
  const whatsappHref = `https://wa.me/918939958899?text=${encodeURIComponent(
    `Hi 365Holidayz, I'm interested in the running offer: ${offer.hotelTitle} (${offer.durationAndPax}, ${offer.priceDisplay} ${offer.sharingBasis}, Travel: ${offer.travelWindow}). Please share availability.`
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="current-offer-modal-title"
      className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#FAF9F6] rounded-3xl shadow-2xl border border-[#E5E2DC] overflow-hidden my-auto max-h-[92vh] flex flex-col lg:grid lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close current offer popup"
          className="absolute top-3.5 right-3.5 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-[#D94E28] text-[#111827] hover:text-white border border-[#E5E2DC] shadow-md flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Official Offer Poster (Uncropped & Crisp) */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#D7ECFB] to-[#EAF5FD] flex items-center justify-center p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-[#E5E2DC]">
          <img
            src={resolveAssetUrl(offer.posterImage)}
            alt={`${offer.hotelTitle} — ${offer.country} Offer Poster`}
            className="w-full max-w-[300px] sm:max-w-[340px] lg:max-w-full max-h-[38vh] lg:max-h-[78vh] object-contain rounded-2xl shadow-md"
          />
        </div>

        {/* Right: Structured Editorial Offer Details & Instant Action */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 overflow-y-auto flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="space-y-2 pr-8">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#D94E28]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Current Running Offer</span>
                <span aria-hidden="true" className="text-[#9CA3AF]">&middot;</span>
                <span className="text-[#010048]">{offer.country}</span>
              </div>

              <h2
                id="current-offer-modal-title"
                className="font-display text-2xl sm:text-3xl font-extrabold text-[#010048] leading-tight tracking-tight text-balance"
              >
                {offer.hotelTitle}
              </h2>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-medium text-[#4B5563]">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#D94E28]" />
                  <span>{offer.durationAndPax}</span>
                </span>
                <span aria-hidden="true" className="text-[#9CA3AF]">&middot;</span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#D94E28]" />
                  <span>Travel Date: {offer.travelWindow}</span>
                </span>
              </div>
            </div>

            {/* Pricing Highlight Bar */}
            <div className="bg-[#010048] text-white rounded-2xl p-5 flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                  Special Package Rate
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="font-condensed text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                    {offer.priceDisplay}
                  </span>
                  <span className="text-xs sm:text-sm text-white/85 font-medium">
                    {offer.sharingBasis}
                  </span>
                </div>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FDBA74]">
                Limited Allocation
              </span>
            </div>

            {/* Inclusions */}
            <div className="space-y-2.5">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6B7280]">
                Package Inclusions
              </h3>
              <ul className="space-y-2">
                {offer.inclusions.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#111827] leading-snug"
                  >
                    <Check className="w-4 h-4 text-[#D94E28] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#6B7280] pt-1">
                <strong className="text-[#4B5563]">Exclusion:</strong> {offer.exclusion}
              </p>
            </div>
          </div>

          {/* Actions & Desk Contact */}
          <div className="space-y-3 pt-4 border-t border-[#E5E2DC]">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onEnquireOffer(offer)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#D94E28] hover:bg-[#010048] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Book / Enquire Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-[#010048] text-[#010048] hover:bg-[#010048] hover:text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
            <p className="text-[11px] text-[#6B7280] text-center sm:text-left font-mono-tabular">
              Desk: {CLIENT_ASSETS.verifiedContacts.phone1} / {CLIENT_ASSETS.verifiedContacts.phone2} &middot; {CLIENT_ASSETS.verifiedContacts.email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
