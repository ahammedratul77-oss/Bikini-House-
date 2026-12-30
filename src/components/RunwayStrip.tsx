import { Play } from 'lucide-react';
import type { Product } from '../types';

interface RunwayStripProps {
  products: Product[];
  onOpenTheater: (productId: string) => void;
}

export function RunwayStrip({ products, onOpenTheater }: RunwayStripProps) {
  const picks = products.slice(0, 14);
  if (picks.length < 4) return null;

  return (
    <section
      aria-label="Midnight Runway Gallery"
      className="relative w-full bg-[#070305] border-t border-[#A8162C]/35 py-14 lg:py-20 overflow-hidden"
    >
      <div className="vault-aura pointer-events-none absolute inset-0 opacity-75" aria-hidden="true" />
      <div className="film-grain pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono tracking-[0.24em] uppercase text-[#D4B276] mb-2">
            Edge-to-Edge · 18+ Midnight Runway
          </p>
          <h2 className="font-display text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.06] text-[#F5EFE8] font-normal">
            Slow burn,{' '}
            <em className="italic text-[#FF4260] font-normal">uninterrupted</em>.
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onOpenTheater(picks[0].id)}
          className="inline-flex items-center gap-2 self-start sm:self-end px-5 py-2.5 bg-white/[0.04] hover:bg-[#A8162C] border border-[#D4B276]/55 hover:border-[#D4B276] text-[12px] font-medium uppercase tracking-[0.1em] text-[#F5EFE8] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Play className="w-3.5 h-3.5 fill-[#FF4260] text-[#FF4260]" />
          Launch Full-Screen Reel
        </button>
      </div>

      {/* Infinite slow-gliding portrait strip */}
      <div className="relative w-full overflow-hidden">
        <div className="runway-track flex gap-4 sm:gap-5 px-2">
          {[...picks, ...picks].map((item, idx) => (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              onClick={() => onOpenTheater(item.id)}
              aria-label={`Open ${item.name} in After-Dark Reel`}
              className="lust-card group relative shrink-0 w-[190px] sm:w-[235px] lg:w-[265px] aspect-[3/4] overflow-hidden bg-[#12090B] border border-white/10 text-left cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.name}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.08] group-hover:brightness-[1.08]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050203]/90 via-transparent to-transparent" />
              {item.mediaType === 'video' && (
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#A8162C]/90 text-[9px] font-mono uppercase tracking-[0.12em] text-white">
                  Film
                </span>
              )}
              <div className="absolute bottom-0 inset-x-0 p-3.5 opacity-90 group-hover:opacity-100 transition-opacity">
                <p className="text-[12px] font-medium text-[#F5EFE8] truncate group-hover:text-[#D4B276] transition-colors">
                  {item.name}
                </p>
                <p className="text-[11px] text-[#A69C93] tabular-nums mt-0.5">
                  {item.color} · ${item.price}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
