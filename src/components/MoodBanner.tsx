import { ArrowRight } from 'lucide-react';
import type { CustomMediaSlot, FilterKey, Product, SiteConfig } from '../types';

interface MoodBannerProps {
  leftProduct: Product;
  rightProduct: Product;
  siteConfig: SiteConfig;
  onShopIntimates: (filter: FilterKey) => void;
  onOpenProduct: (product: Product) => void;
}

function MoodMediaFrame({
  slot,
  fallback,
  onClick,
}: {
  slot: CustomMediaSlot;
  fallback: Product;
  onClick: () => void;
}) {
  const isCustomVideo = slot.mode === 'custom' && slot.mediaType === 'video' && Boolean(slot.videoUrl);
  const isCustomImage = slot.mode === 'custom' && slot.mediaType === 'image' && Boolean(slot.imageUrl);

  return (
    <button
      type="button"
      onClick={onClick}
      className="lg:col-span-3 group text-left cursor-pointer"
    >
      <div className="lust-card relative aspect-[3/4] overflow-hidden bg-[#170E11] border border-white/12">
        {isCustomVideo ? (
          <video
            src={slot.videoUrl}
            poster={slot.imageUrl}
            autoPlay
            loop
            muted={slot.muted !== false}
            playsInline
            className="w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <img
            src={isCustomImage ? slot.imageUrl : fallback.image}
            alt={slot.headline || fallback.name}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-105 group-hover:brightness-[1.06]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 text-[12px] text-[#F5EFE8]">
          {slot.mode === 'custom' ? slot.headline || fallback.name : fallback.name}
        </span>
      </div>
    </button>
  );
}

export function MoodBanner({
  leftProduct,
  rightProduct,
  siteConfig,
  onShopIntimates,
  onOpenProduct,
}: MoodBannerProps) {
  return (
    <section id="mood" className="relative w-full bg-[#0A0507] border-y border-[#A8162C]/35 overflow-hidden">
      <div className="mood-aura animate-aura-pulse pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="film-grain pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <MoodMediaFrame
            slot={siteConfig.moodLeftSlot}
            fallback={leftProduct}
            onClick={() => onOpenProduct(leftProduct)}
          />

          <div className="lg:col-span-6 text-center px-2 sm:px-8 py-4">
            <p className="text-[12px] tracking-[0.22em] uppercase text-[#D4B276] mb-4">
              {siteConfig.moodEyebrow}
            </p>
            <h2 className="font-display text-[clamp(2.3rem,4.3vw,3.9rem)] leading-[1.03] text-[#F5EFE8] font-normal text-balance">
              {siteConfig.moodTitlePrefix}{' '}
              <em className="italic text-[#FF4260] font-normal">{siteConfig.moodTitleAccent}</em>{' '}
              {siteConfig.moodTitleSuffix}
            </h2>
            <p className="mt-5 text-[15px] leading-[1.72] text-[#BFB3A9] max-w-[42ch] mx-auto">
              {siteConfig.moodSubtitle}
            </p>
            <button
              type="button"
              onClick={() => onShopIntimates('Intimates & Lace')}
              className="crimson-glow-btn mt-8 inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#A8162C] border border-[#A8162C] text-[#F5EFE8] hover:bg-[#D6203C] hover:border-[#D6203C] text-[12px] font-medium tracking-[0.12em] uppercase cursor-pointer min-h-[48px]"
            >
              {siteConfig.moodCta}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <MoodMediaFrame
            slot={siteConfig.moodRightSlot}
            fallback={rightProduct}
            onClick={() => onOpenProduct(rightProduct)}
          />
        </div>
      </div>
    </section>
  );
}
