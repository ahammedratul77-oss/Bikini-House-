import { ArrowUpRight, Play } from 'lucide-react';
import type { CustomMediaSlot, Product, SiteConfig } from '../types';

interface MidnightPoolBannerProps {
  leftFilm: Product;
  rightFilm: Product;
  siteConfig: SiteConfig;
  onOpenProduct: (product: Product) => void;
  onOpenTheater: (productId: string) => void;
}

export function MidnightPoolBanner({
  leftFilm,
  rightFilm,
  siteConfig,
  onOpenProduct,
  onOpenTheater,
}: MidnightPoolBannerProps) {
  const films: {
    key: string;
    product: Product;
    slot: CustomMediaSlot;
    fallbackLabel: string;
    fallbackHeadline: string;
  }[] = [
    {
      key: 'pool1',
      product: leftFilm,
      slot: siteConfig.poolSlot1,
      fallbackLabel: 'Scene 01 · Candlelit Water',
      fallbackHeadline: 'Wet-look noir, carved in shadow.',
    },
    {
      key: 'pool2',
      product: rightFilm,
      slot: siteConfig.poolSlot2,
      fallbackLabel: 'Scene 02 · Twilight Infinity Edge',
      fallbackHeadline: 'Molten gold after sundown.',
    },
  ];

  return (
    <section
      id="after-dark"
      className="relative w-full bg-[#060304] border-y border-[#A8162C]/35 overflow-hidden py-16 lg:py-24"
    >
      <div className="vault-aura animate-aura-pulse pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="film-grain pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-white/10">
          <div>
            <p className="text-[12px] tracking-[0.22em] uppercase text-[#D4B276] mb-2.5">
              {siteConfig.poolEyebrow}
            </p>
            <h2 className="font-display text-[clamp(2.1rem,3.8vw,3.4rem)] leading-[1.04] font-normal text-[#F5EFE8]">
              {siteConfig.poolTitlePrefix}{' '}
              <em className="italic text-[#FF4260] font-normal">{siteConfig.poolTitleAccent}</em>{' '}
              {siteConfig.poolTitleSuffix}
            </h2>
          </div>
          <p className="text-[14px] text-[#BFB3A9] max-w-[38ch]">
            {siteConfig.poolSubtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {films.map(({ key, product, slot, fallbackLabel, fallbackHeadline }) => {
            const isCustomVideo = slot.mode === 'custom' && slot.mediaType === 'video' && Boolean(slot.videoUrl);
            const isCustomImage = slot.mode === 'custom' && slot.mediaType === 'image' && Boolean(slot.imageUrl);
            const label = slot.label || fallbackLabel;
            const headline = slot.headline || fallbackHeadline;

            return (
              <div
                key={key}
                className="lust-card group relative aspect-[16/9] overflow-hidden bg-[#120A0C] border border-white/12"
              >
                <button
                  type="button"
                  onClick={() => onOpenTheater(product.id)}
                  className="block w-full h-full cursor-pointer text-left"
                  aria-label={`Play After-Dark Reel from ${headline}`}
                >
                  {isCustomVideo ? (
                    <video
                      src={slot.videoUrl}
                      poster={slot.imageUrl}
                      autoPlay
                      loop
                      muted={slot.muted !== false}
                      playsInline
                      className="w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <img
                      src={isCustomImage ? slot.imageUrl : product.image}
                      alt={headline}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-[1.05] group-hover:brightness-[1.06]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060304]/92 via-[#060304]/25 to-transparent" />

                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-black/55 border border-[#D4B276]/70 flex items-center justify-center opacity-80 group-hover:opacity-100 group-hover:scale-110 group-hover:bg-[#A8162C]/90 transition-all backdrop-blur-sm">
                    <Play className="w-5 h-5 fill-[#F5EFE8] text-[#F5EFE8] ml-0.5" />
                  </span>
                </button>

                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-7 flex items-end justify-between gap-4 pointer-events-none">
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#D4B276]">
                      {label}
                    </p>
                    <p className="font-display italic text-[24px] sm:text-[30px] text-[#F5EFE8] leading-tight mt-1">
                      {headline}
                    </p>
                    <p className="text-[13px] text-[#D8CFC6] mt-1 tabular-nums">
                      {isCustomVideo || isCustomImage ? (slot.mode === 'custom' ? 'Custom Feature' : product.name) : `${product.name} · $${product.price}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    aria-label={`Shop ${product.name}`}
                    className="pointer-events-auto w-10 h-10 bg-[#A8162C] hover:bg-[#D4B276] hover:text-[#0A0909] text-[#F5EFE8] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
