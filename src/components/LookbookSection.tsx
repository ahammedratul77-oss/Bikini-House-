import { ArrowUpRight } from 'lucide-react';
import type { Product, SiteConfig } from '../types';

interface LookbookSectionProps {
  featuredProducts: Product[];
  siteConfig?: SiteConfig;
  onOpenDetail: (product: Product) => void;
}

export function LookbookSection({ featuredProducts, siteConfig, onOpenDetail }: LookbookSectionProps) {
  const pillars = [
    {
      index: '01',
      title: 'Italian Recycled Nylon',
      copy: 'Double-lined matte, velvet, and crinkle swim fabrics engineered for chlorine resistance, quick drying, and zero sheer exposure.',
    },
    {
      index: '02',
      title: 'Sculpted Gold Hardware',
      copy: 'Custom brushed gold O-rings, clasps, and tortoise-shell accents treated to resist salt water corrosion and intense sun.',
    },
    {
      index: '03',
      title: 'Sheer to Structured Intimates',
      copy: 'Embroidered tulle, satin seams, and combed cotton crafted across 32B through 38D for sculpted day-to-night allure.',
    },
  ];

  return (
    <section id="lookbook" className="w-full bg-[#080707] text-[#F5EFE8] py-20 lg:py-28">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/12">
          <div>
            <p className="text-[12px] tracking-[0.16em] uppercase text-[#C9A96E] mb-3">
              {siteConfig?.lookbookEyebrow || 'Editorial Chapter · Summer to Twilight'}
            </p>
            <h2 className="font-display text-[clamp(2.1rem,3.8vw,3.4rem)] leading-[1.06] font-normal text-[#F5EFE8] text-balance">
              {siteConfig?.lookbookTitlePrefix || 'The'}{' '}
              <em className="italic text-[#E4C994] font-normal">
                {siteConfig?.lookbookTitleAccent || 'After-Hours'}
              </em>{' '}
              {siteConfig?.lookbookTitleSuffix || 'Lookbook'}
            </h2>
          </div>
          <p className="text-[15px] leading-[1.65] text-[#A69C93] max-w-[44ch]">
            {siteConfig?.lookbookSubtitle ||
              'A focused study in plush midnight velvet, luminous satin, architectural cutouts, and sheer embroidered tulle. Select any frame to inspect fit and construction.'}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product, idx) => (
            <button
              key={product.id}
              type="button"
              onClick={() => onOpenDetail(product)}
              className="group text-left flex flex-col cursor-pointer"
            >
              <div className="lust-card relative w-full aspect-[3/4] overflow-hidden bg-[#140D0F] border border-white/10">
                <img
                  src={product.image}
                  alt={`${product.name} editorial look`}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.06] group-hover:brightness-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0909]/85 via-black/10 to-transparent" />
                <div className="absolute bottom-4 inset-x-4 flex items-end justify-between gap-2">
                  <div>
                    <span className="block font-mono text-[11px] text-[#C9A96E] tabular-nums">
                      0{idx + 1} · {product.color}
                    </span>
                    <span className="block text-[15px] font-medium text-[#F5EFE8] mt-0.5 leading-snug">
                      {product.name}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#C9A96E] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                </div>
              </div>
              <div className="pt-3 flex items-center justify-between text-[13px] text-[#A69C93] border-b border-white/12 pb-3">
                <span>{product.category}</span>
                <span className="tabular-nums text-[#F5EFE8]">${product.price}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-16 pt-12 border-t border-white/12 grid grid-cols-1 md:grid-cols-3 gap-10">
          {pillars.map((pillar) => (
            <div key={pillar.index}>
              <p className="font-mono text-[12px] text-[#C9A96E] tabular-nums mb-3">
                {pillar.index}
              </p>
              <h3 className="font-display text-[23px] text-[#F5EFE8] font-normal">
                {pillar.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.65] text-[#A69C93] max-w-[38ch]">
                {pillar.copy}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
