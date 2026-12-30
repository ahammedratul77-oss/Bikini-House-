import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { FilterKey, Product, SiteConfig } from '../types';

interface VaultSectionProps {
  vaultProducts: Product[];
  siteConfig: SiteConfig;
  onOpenDetail: (product: Product) => void;
  onExploreAll: (filter: FilterKey) => void;
}

export function VaultSection({
  vaultProducts,
  siteConfig,
  onOpenDetail,
  onExploreAll,
}: VaultSectionProps) {
  if (vaultProducts.length === 0) return null;

  const [lead, ...rest] = vaultProducts;

  return (
    <section
      id="vault"
      className="relative w-full bg-[#070405] border-b border-[#A8162C]/35 overflow-hidden py-16 lg:py-24"
    >
      <div className="vault-aura animate-aura-pulse pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="film-grain pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/10">
          <div>
            <p className="text-[12px] tracking-[0.22em] uppercase text-[#D4B276] mb-3">
              {siteConfig.vaultEyebrow}
            </p>
            <h2 className="font-display text-[clamp(2.25rem,4.1vw,3.8rem)] leading-[1.02] font-normal text-[#F5EFE8] text-balance">
              {siteConfig.vaultTitlePrefix}{' '}
              <em className="italic text-[#FF4260] font-normal">{siteConfig.vaultTitleAccent}</em>{' '}
              {siteConfig.vaultTitleSuffix}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onExploreAll('Dark Fantasy & Couture')}
            className="crimson-glow-btn inline-flex items-center gap-2.5 self-start lg:self-end px-6 py-3 bg-[#A8162C] hover:bg-[#D6203C] text-[#F5EFE8] text-[12px] font-medium tracking-[0.1em] uppercase whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
          >
            {siteConfig.vaultCta}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Asymmetric editorial showcase */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
          {/* Dominant centerpiece look */}
          <button
            type="button"
            onClick={() => onOpenDetail(lead)}
            className="lust-card lg:col-span-5 group relative aspect-[3/4] lg:aspect-auto lg:min-h-[600px] overflow-hidden bg-[#120A0C] border border-[#A8162C]/50 text-left cursor-pointer"
          >
            <img
              src={lead.image}
              alt={lead.name}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
            {lead.mediaType === 'video' && (
              <span className="pointer-events-none absolute top-4 left-4 px-2.5 py-1 bg-[#A8162C]/90 border border-[#D4B276]/50 text-[#F5EFE8] text-[10px] font-mono tracking-[0.14em] uppercase">
                18+ Film
              </span>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#070506]/92 via-[#070506]/20 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#C9A96E] mb-1">
                  Centerpiece · {lead.color}
                </p>
                <h3 className="font-display italic text-[28px] sm:text-[34px] text-[#F5EFE8] leading-tight">
                  {lead.name}
                </h3>
                <p className="text-[14px] text-[#D8CFC6] mt-1.5 tabular-nums">${lead.price}</p>
              </div>
              <span className="w-10 h-10 bg-[#9E1B28] group-hover:bg-[#C9A96E] group-hover:text-[#0A0909] text-[#F5EFE8] flex items-center justify-center transition-colors shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </button>

          {/* Right 6-card vault grid */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
            {rest.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenDetail(item)}
                className="lust-card group relative aspect-[3/4] overflow-hidden bg-[#120A0C] border border-white/10 text-left cursor-pointer"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                {item.mediaType === 'video' && (
                  <span className="pointer-events-none absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#A8162C]/90 border border-[#D4B276]/45 text-[#F5EFE8] text-[9px] font-mono tracking-[0.12em] uppercase">
                    Film
                  </span>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#070506]/90 via-transparent to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4">
                  <p className="text-[13px] font-medium text-[#F5EFE8] leading-snug line-clamp-1 group-hover:text-[#C9A96E] transition-colors">
                    {item.name}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-[12px] text-[#A69C93]">
                    <span className="truncate pr-2">{item.color}</span>
                    <span className="text-[#F5EFE8] tabular-nums shrink-0">${item.price}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
