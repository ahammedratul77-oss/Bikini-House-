import { useEffect, useState } from 'react';
import { ArrowRight, Play, Volume2, VolumeX } from 'lucide-react';
import { HERO_CAMPAIGNS } from '../data/products';
import type { FilterKey, SiteConfig } from '../types';

interface HeroProps {
  totalCount: number;
  siteConfig: SiteConfig;
  onShopCategory: (filter: FilterKey) => void;
  onViewLookbook: () => void;
  onOpenProductById: (id: string) => void;
  onOpenTheater: (productId?: string) => void;
}

export function Hero({
  totalCount,
  siteConfig,
  onShopCategory,
  onViewLookbook,
  onOpenProductById,
  onOpenTheater,
}: HeroProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [videoMuted, setVideoMuted] = useState(siteConfig.heroMedia.muted !== false);

  useEffect(() => {
    setVideoMuted(siteConfig.heroMedia.muted !== false);
  }, [siteConfig.heroMedia.muted]);

  const useCustomHeroMedia =
    siteConfig.heroMedia.mode === 'custom' &&
    ((siteConfig.heroMedia.mediaType === 'video' && Boolean(siteConfig.heroMedia.videoUrl)) ||
      (siteConfig.heroMedia.mediaType === 'image' && Boolean(siteConfig.heroMedia.imageUrl)));

  useEffect(() => {
    if (isPaused || useCustomHeroMedia) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_CAMPAIGNS.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPaused, useCustomHeroMedia]);

  const current = HERO_CAMPAIGNS[activeSlide];
  const marqueeList =
    siteConfig.marqueeItems.length > 0 ? siteConfig.marqueeItems : ['18+ Private Atelier'];

  return (
    <section
      id="top"
      className="relative w-full bg-[#070405] border-b border-[#A8162C]/35 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Living atmospheric crimson & gold radial aura + 35mm film grain */}
      <div className="hero-aura animate-aura-pulse pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="film-grain pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-10 lg:pt-12 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left editorial column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2 lg:py-8">
            <div>
              <p className="text-[12px] tracking-[0.22em] uppercase text-[#D4B276] mb-6">
                {siteConfig.heroEyebrow}
              </p>

              <h1 className="font-display text-[clamp(2.9rem,5.7vw,5.25rem)] leading-[0.99] tracking-[-0.015em] text-[#F5EFE8] font-normal text-balance max-w-xl">
                {siteConfig.heroTitlePrefix}{' '}
                <em className="italic text-[#FF4260] font-normal">
                  {siteConfig.heroTitleAccent}
                </em>{' '}
                {siteConfig.heroTitleSuffix}
              </h1>

              <p className="mt-6 text-[15px] sm:text-[16px] leading-[1.72] text-[#BFB3A9] max-w-[44ch]">
                {totalCount} {siteConfig.heroSubtitle}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onShopCategory('Dark Fantasy & Couture')}
                  className="crimson-glow-btn inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#A8162C] hover:bg-[#D6203C] text-[#F5EFE8] text-[13px] font-medium tracking-[0.09em] uppercase whitespace-nowrap shrink-0 cursor-pointer min-h-[48px]"
                >
                  {siteConfig.heroPrimaryCta}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTheater(current.id)}
                  className="inline-flex items-center gap-2 px-5 py-3.5 bg-white/[0.04] hover:bg-white/[0.1] border border-[#D4B276]/55 hover:border-[#D4B276] text-[#F5EFE8] text-[12px] font-medium tracking-[0.1em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[48px]"
                >
                  <Play className="w-3.5 h-3.5 fill-[#FF4260] text-[#FF4260]" />
                  {siteConfig.heroReelCta}
                </button>
                <button
                  type="button"
                  onClick={onViewLookbook}
                  className="px-2 py-3 text-[12px] font-medium tracking-[0.08em] uppercase text-[#C8BCB2] border-b border-white/25 hover:text-[#D4B276] hover:border-[#D4B276] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                >
                  All {totalCount} Pieces
                </button>
              </div>
            </div>

            {/* Interactive 5-frame lookbook reel */}
            <div className="mt-12 pt-6 border-t border-white/12">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[11px] tracking-[0.16em] uppercase text-[#A69C93]">
                  Campaign Reel
                </p>
                <p className="font-mono text-[11px] text-[#D4B276] tabular-nums">
                  {useCustomHeroMedia
                    ? siteConfig.heroMedia.mediaType === 'video'
                      ? 'CUSTOM FILM'
                      : 'CUSTOM LOOK'
                    : `${current.index} / 0${HERO_CAMPAIGNS.length}`}
                </p>
              </div>
              <div className="grid grid-cols-5 gap-2.5">
                {HERO_CAMPAIGNS.map((slide, idx) => {
                  const isActive = !useCustomHeroMedia && idx === activeSlide;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`View look ${slide.index}: ${slide.label}`}
                      className="group text-left cursor-pointer"
                    >
                      <div
                        className={`relative w-full aspect-[3/4] overflow-hidden bg-[#181414] transition-all duration-300 ${
                          isActive
                            ? 'ring-1 ring-[#C9A96E] opacity-100'
                            : 'opacity-45 hover:opacity-85'
                        }`}
                      >
                        <img
                          src={slide.image}
                          alt={slide.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <span
                        className={`hidden sm:block mt-2 text-[11px] truncate transition-colors ${
                          isActive ? 'text-[#F5EFE8]' : 'text-[#A69C93] group-hover:text-[#F5EFE8]'
                        }`}
                      >
                        {slide.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right cinematic featured portrait OR custom Video / Photo slot */}
          <div className="lg:col-span-6 relative flex flex-col">
            <div className="lust-card group relative w-full aspect-[3/4] lg:aspect-auto lg:h-full lg:min-h-[650px] overflow-hidden bg-[#140A0D] border border-[#A8162C]/45">
              {/* Liquid crimson slide timer bar (only when auto-cycling reel) */}
              {!useCustomHeroMedia && !isPaused && (
                <div className="absolute top-0 inset-x-0 z-20 h-[2px] bg-white/15">
                  <div
                    key={`hero-prog-${current.id}-${activeSlide}`}
                    style={{ ['--reel-duration' as string]: '5200ms' }}
                    className="reel-progress-bar h-full w-full bg-gradient-to-r from-[#A8162C] via-[#FF3B5C] to-[#D4B276]"
                  />
                </div>
              )}

              {useCustomHeroMedia &&
              siteConfig.heroMedia.mediaType === 'video' &&
              siteConfig.heroMedia.videoUrl ? (
                <video
                  key={`hero-custom-vid-${siteConfig.heroMedia.videoUrl}`}
                  src={siteConfig.heroMedia.videoUrl}
                  poster={siteConfig.heroMedia.imageUrl}
                  autoPlay
                  loop
                  muted={videoMuted}
                  playsInline
                  className="w-full h-full object-cover object-center"
                />
              ) : useCustomHeroMedia && siteConfig.heroMedia.imageUrl ? (
                <img
                  key={`hero-custom-img-${siteConfig.heroMedia.imageUrl}`}
                  src={siteConfig.heroMedia.imageUrl}
                  alt={siteConfig.heroMedia.headline || 'Featured look'}
                  className="w-full h-full object-cover object-top animate-ken-burns"
                />
              ) : (
                <img
                  key={current.id}
                  src={current.image}
                  alt={`${current.label} — ${current.subtitle}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top animate-ken-burns"
                />
              )}

              {/* Subtle warm vignette scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#070305]/92 via-[#070305]/12 to-transparent pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#070305]/28 via-transparent to-transparent pointer-events-none" />

              {/* Top-right controls: Mute toggle for video + Play Reel */}
              <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
                {useCustomHeroMedia && siteConfig.heroMedia.mediaType === 'video' && (
                  <button
                    type="button"
                    onClick={() => setVideoMuted((m) => !m)}
                    aria-label={videoMuted ? 'Unmute hero video' : 'Mute hero video'}
                    className="h-9 w-9 flex items-center justify-center bg-black/55 hover:bg-[#A8162C] border border-[#D4B276]/55 text-[#F5EFE8] backdrop-blur-md transition-colors cursor-pointer"
                  >
                    {videoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenTheater(current.id)}
                  aria-label="Open full-screen After-Dark Reel"
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-black/55 hover:bg-[#A8162C] border border-[#D4B276]/55 text-[11px] font-mono uppercase tracking-[0.14em] text-[#F5EFE8] backdrop-blur-md transition-colors cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-[#FF4260] text-[#FF4260]" />
                  <span>Play Reel</span>
                </button>
              </div>

              <div className="absolute bottom-0 inset-x-0 p-6 sm:p-9 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[12px] tracking-[0.12em] uppercase text-[#D4B276] tabular-nums">
                    {useCustomHeroMedia
                      ? siteConfig.heroMedia.label || '18+ Featured Spotlight'
                      : `Look ${current.index} · ${current.subtitle}`}
                  </p>
                  <p className="font-display italic text-[30px] sm:text-[38px] text-[#F5EFE8] leading-tight mt-1">
                    {useCustomHeroMedia
                      ? siteConfig.heroMedia.headline || 'After-Dark Feature'
                      : current.label}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    useCustomHeroMedia
                      ? onViewLookbook()
                      : onOpenProductById(current.id)
                  }
                  className="px-5 py-2.5 bg-[#F5EFE8] text-[#0A0909] text-[12px] font-medium tracking-[0.08em] uppercase hover:bg-[#D4B276] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
                >
                  {useCustomHeroMedia ? 'Explore Vault' : 'Shop Look'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tactile editorial marquee strip */}
      <div className="w-full border-t border-white/10 bg-[#100D0D] py-3.5 overflow-hidden">
        <div className="marquee-track">
          {[...marqueeList, ...marqueeList].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center text-[12px] tracking-[0.18em] uppercase text-[#A69C93] whitespace-nowrap"
            >
              <span className="px-6">{item}</span>
              <span className="text-[#C9A96E]" aria-hidden="true">/</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
