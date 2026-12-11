import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Sparkles } from 'lucide-react';
import {
  ABOUT_TEAM_IMAGES,
  CLIENT_ASSETS,
  CORE_TEAM_MEMBERS,
  GENERATED_ASSETS,
  resolveAssetUrl
} from '../data/stockImages';
import { CTASection } from '../components/common/CTASection';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-[#FAF9F6] pt-28 sm:pt-36">
      {/* Editorial Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#D94E28]">
          <span>About 365Holidayz</span>
          <span aria-hidden="true" className="text-[#9CA3AF]">&middot;</span>
          <span className="text-[#4B5563]">{CLIENT_ASSETS.brandTagline}</span>
        </div>
        <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#111827] leading-[1.02] text-balance">
          THE LEGACY &amp; LUXURY
        </h1>
        <p className="text-lg sm:text-2xl text-[#4B5563] font-normal max-w-3xl leading-relaxed">
          Three Decades of Travel Wisdom, Curated for Your Next Journey.
        </p>
      </section>

      {/* Official Founder Message: Aameena */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 sm:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Founder Portrait */}
          <div className="lg:col-span-5">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#E8E4DC] border border-[#E5E2DC]">
              <img
                src={resolveAssetUrl(ABOUT_TEAM_IMAGES.founder)}
                alt="Aameena, Founder of 365Holidayz"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="mt-4 flex items-baseline justify-between border-t border-[#E5E2DC] pt-4">
              <div>
                <p className="font-display text-lg font-bold text-[#111827]">Aameena</p>
                <p className="text-xs text-[#6B7280] uppercase tracking-[0.14em]">
                  Founder &middot; 365Holidayz
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#D94E28]">
                30+ Years Experience
              </span>
            </div>
          </div>

          {/* Founder Message from Official Profile */}
          <div className="lg:col-span-7 space-y-7">
            <div className="space-y-1.5 border-b border-[#E5E2DC] pb-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D94E28] block">
                Founder Message
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] text-balance">
                Mastering the Art of the Perfect Itinerary
              </h2>
            </div>

            <div className="space-y-6 text-base sm:text-xl text-[#111827] leading-relaxed font-normal">
              <p>
                I am Aameena, the founder of 365Holidayz, and I believe that a holiday is more than just a destination&mdash;it&rsquo;s a collection of perfectly timed moments. With my deep-rooted experience in the international travel and tourism industry for over 30 years, I have seen the world change, but one thing remains constant: the desire for seamless, soul-stirring travel. My career has been dedicated to mastering the art of the &lsquo;perfect itinerary,&rsquo; specializing in luxury international retreats and bespoke global experiences.
              </p>
              <p>
                At 365Holidayz, we don&rsquo;t just book tickets; we design memories. Whether it&rsquo;s a private villa stay in Maldives or a curated business retreat in Bali, my promise to you is a journey backed by professional insight, global partnerships, and a passion for excellence.
              </p>
              <p className="font-display text-xl sm:text-2xl font-bold text-[#010048] pt-1">
                &ldquo;Your world, expertly curated.&rdquo;
              </p>
              <div className="text-base text-[#4B5563]">
                <p>Warmly,</p>
                <p className="font-display text-lg font-bold text-[#111827] mt-0.5">Aameena</p>
              </div>
            </div>

            <div className="pt-6 border-t border-[#E5E2DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-sm text-[#4B5563]">
                In association with <strong className="text-[#111827]">365Eventz</strong> &amp; <strong className="text-[#111827]">K7photography</strong>.
              </div>
              <Link
                to="/destinations"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#010048] hover:bg-[#D94E28] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors w-fit shrink-0 whitespace-nowrap"
              >
                <span>Explore Destinations</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Core Team Section */}
      <section className="py-20 sm:py-28 bg-white border-y border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-3xl space-y-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D94E28] block">
              Leadership &amp; Operations
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#111827] tracking-tight text-balance">
              OUR CORE TEAM
            </h2>
            <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed">
              Experienced hospitality leaders, event directors, and global travel specialists guiding every departure and celebration.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {CORE_TEAM_MEMBERS.map((member) => (
              <article
                key={member.id}
                className="bg-[#FAF9F6] border border-[#E5E2DC] rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="p-6 sm:p-7 pb-0 flex items-center gap-5">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-[#E8E4DC] border border-[#E5E2DC] shrink-0">
                    <img
                      src={member.image}
                      alt={`${member.name}, ${member.role}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h3 className="font-display text-xl font-extrabold text-[#111827] leading-tight">
                      {member.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#010048] leading-snug">
                      {member.role}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#6B7280] font-mono-tabular pt-0.5">
                      <span>{member.experienceBadge}</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3 text-sm text-[#4B5563] leading-relaxed">
                    {member.bio.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#E5E2DC] space-y-1">
                    <p className="text-xs font-semibold text-[#111827]">
                      {member.affiliation}
                    </p>
                    {member.highlightNote && (
                      <p className="text-xs text-[#D94E28] font-medium">
                        {member.highlightNote}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Sister Entity Feature: 365Eventz & K7photography */}
      <section className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch bg-white border border-[#E5E2DC] rounded-2xl overflow-hidden p-6 sm:p-10">
          <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D94E28]">
              <span>Sister Venture</span>
              <span aria-hidden="true" className="text-[#9CA3AF]">&middot;</span>
              <span className="text-[#4B5563]">365Eventz &amp; K7photography</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#111827] tracking-tight text-balance">
              From Destination Weddings to Corporate Summits
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
              Together with Director <strong className="text-[#111827]">V. Kesavan</strong>, our associate entity <strong className="text-[#111827]">365Eventz</strong> delivers end-to-end event management spanning intimate private celebrations, destination weddings, and international corporate &amp; MICE conferences.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E5E2DC]">
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#010048]">
                  <Sparkles className="w-4 h-4 text-[#D94E28] shrink-0" />
                  <span>365Eventz</span>
                </div>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                  Comprehensive event production from private parties to executive corporate gatherings, backed by 20 years of event mastery.
                </p>
              </div>
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#010048]">
                  <Camera className="w-4 h-4 text-[#D94E28] shrink-0" />
                  <span>K7photography</span>
                </div>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                  Our signature photography and videography house&mdash;a renowned industry name for more than two decades.
                </p>
              </div>
            </div>
            <div className="pt-2">
              <Link
                to="/holiday-types/mice-corporate"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#010048] hover:text-[#D94E28] transition-colors"
              >
                <span>Explore Summit &amp; Shore MICE Travel</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto rounded-xl overflow-hidden bg-[#E8E4DC]">
            <img
              src={GENERATED_ASSETS.swissHoneymoon}
              alt="Three decades of curated international travel and milestone celebrations"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <CTASection />
    </div>
  );
};
