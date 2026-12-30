import { ArrowUpRight } from 'lucide-react';
import type { Product } from '../types';

interface RecentlyViewedStripProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export function RecentlyViewedStrip({
  products,
  onSelectProduct,
}: RecentlyViewedStripProps) {
  if (products.length === 0) return null;

  return (
    <section
      aria-label="Recently viewed pieces"
      className="w-full bg-[#080406] border-t border-white/10 py-14 lg:py-16"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#D4B276] mb-1.5">
              Continue Exploring
            </p>
            <h2 className="font-display text-[26px] sm:text-[32px] font-normal text-[#F5EFE8] leading-tight">
              Recently <em className="italic text-[#FF4260] font-normal">Viewed</em>
            </h2>
          </div>
          <p className="text-[12px] text-[#A69C93] tabular-nums hidden sm:block">
            {products.length} saved in session
          </p>
        </div>

        <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {products.slice(0, 6).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectProduct(item)}
              className="group text-left cursor-pointer"
            >
              <div className="lust-card relative w-full aspect-[3/4] overflow-hidden bg-[#140D0F] border border-white/10">
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <ArrowUpRight className="w-3.5 h-3.5 text-[#D4B276] absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <p className="mt-2 text-[13px] font-medium text-[#F5EFE8] group-hover:text-[#D4B276] transition-colors truncate">
                {item.name}
              </p>
              <p className="text-[12px] text-[#A69C93] tabular-nums mt-0.5">
                ${item.price}
                <span className="mx-1.5 text-white/25" aria-hidden="true">·</span>
                {item.color}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
