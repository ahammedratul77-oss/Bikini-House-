import { useState } from 'react';
import { ArrowRight, Flame, Mail, SlidersHorizontal } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { AmbienceMode, FilterKey, SiteConfig } from '../types';
import type { InfoModalTopic } from './InfoModal';

interface FooterProps {
  categories: string[];
  ambience: AmbienceMode;
  siteConfig: SiteConfig;
  onToggleAmbience: () => void;
  onSelectCategory: (filter: FilterKey) => void;
  onOpenInfo: (topic: InfoModalTopic) => void;
  onResetAgeGate: () => void;
  onOpenAdmin: () => void;
}

export function Footer({
  categories,
  ambience,
  siteConfig,
  onToggleAmbience,
  onSelectCategory,
  onOpenInfo,
  onResetAgeGate,
  onOpenAdmin,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const contactEmail = siteConfig.contactEmail || 'ahammedratul77@gmail.com';
  const paymentBadges = ['Cash on Delivery', 'bKash', 'Nagad', 'Rocket', 'Visa', 'Mastercard'];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim();
    if (!clean || !clean.includes('@')) return;
    try {
      const saved = JSON.parse(localStorage.getItem('sexhouse_subscribers_v1') || '[]');
      if (!saved.includes(clean)) {
        saved.push(clean);
        localStorage.setItem('sexhouse_subscribers_v1', JSON.stringify(saved));
      }
    } catch {
      // ignore storage errors
    }
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="w-full bg-[#060405] border-t border-[#9E1B28]/25 pt-16 pb-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-white/12">
          <div className="md:col-span-4 space-y-5">
            <BrandLogo
              size="lg"
              showWordmark
              showTag
              primaryText={siteConfig.brandNamePrimary}
              scriptText={siteConfig.brandNameScript}
              tagline={siteConfig.brandTagline}
              customLogoUrl={siteConfig.customLogoUrl}
            />
            <p className="text-[14px] leading-[1.65] text-[#A69C93] max-w-[34ch]">
              {siteConfig.footerBio}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#9E1B28]/20 hover:bg-[#9E1B28] border border-[#9E1B28]/60 text-[12px] font-medium tracking-[0.08em] uppercase text-[#F5EFE8] transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#C9A96E]" />
                Open Admin Studio
              </button>
              <button
                type="button"
                onClick={onToggleAmbience}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/[0.04] hover:border-[#C9A96E] border border-white/15 text-[12px] font-medium tracking-[0.08em] uppercase text-[#F5EFE8] transition-colors cursor-pointer"
              >
                <Flame
                  className={`w-3.5 h-3.5 ${
                    ambience === 'crimson' ? 'text-[#FF3B5C]' : 'text-[#C9A96E]'
                  }`}
                />
                {ambience === 'crimson' ? 'Crimson Chamber On' : 'Obsidian Noir'}
              </button>
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#C9A96E] mb-4">
              {siteConfig.footerCollectionsHeading}
            </p>
            <ul className="space-y-2.5 text-[14px] text-[#A69C93]">
              {categories.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className="text-left hover:text-[#F5EFE8] transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#C9A96E] mb-4">
              {siteConfig.footerCareHeading}
            </p>
            <ul className="space-y-2.5 text-[14px] text-[#A69C93]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('size-guide')}
                  className="hover:text-[#F5EFE8] transition-colors cursor-pointer"
                >
                  Size Guide
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('shipping')}
                  className="hover:text-[#F5EFE8] transition-colors cursor-pointer"
                >
                  Shipping &amp; Returns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('care')}
                  className="hover:text-[#F5EFE8] transition-colors cursor-pointer"
                >
                  Garment Care
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('payment')}
                  className="hover:text-[#F5EFE8] transition-colors cursor-pointer"
                >
                  Payment Methods
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('terms-18')}
                  className="hover:text-[#F5EFE8] transition-colors cursor-pointer"
                >
                  18+ Privacy &amp; Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('contact')}
                  className="hover:text-[#F5EFE8] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#C9A96E] mb-4">
              {siteConfig.footerNewsletterHeading}
            </p>
            <p className="text-[14px] text-[#A69C93] leading-[1.6] mb-4">
              {siteConfig.footerNewsletterCopy}
            </p>
            {subscribed ? (
              <p className="text-[14px] text-[#C9A96E] font-medium py-3 border-b border-[#C9A96E]">
                Saved — you are on the private list.
              </p>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-center border-b border-white/35 focus-within:border-[#C9A96E]"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  aria-label="Email address for private list"
                  className="flex-1 h-11 bg-transparent text-[14px] text-[#F5EFE8] placeholder:text-[#A69C93]/70 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="px-2 h-11 text-[#F5EFE8] hover:text-[#C9A96E] transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            <div className="mt-5 pt-4 border-t border-white/10 space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#C9A96E]">
                Direct Contact
              </p>
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-2 text-[13px] text-[#F5EFE8] hover:text-[#C9A96E] transition-colors break-all"
              >
                <Mail className="w-3.5 h-3.5 text-[#C9A96E] shrink-0" />
                {contactEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Accepted Payment Methods Strip */}
        <div className="py-5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenInfo('payment')}
            className="text-[11px] uppercase tracking-[0.14em] text-[#C9A96E] hover:text-[#F5EFE8] transition-colors cursor-pointer"
          >
            Accepted Payment Methods
          </button>
          <div className="flex flex-wrap items-center gap-2">
            {paymentBadges.map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => onOpenInfo('payment')}
                className="px-2.5 py-1 bg-[#140C0E] border border-white/12 hover:border-[#C9A96E]/60 text-[11px] font-mono tracking-[0.06em] text-[#E6DDD5] transition-colors cursor-pointer"
              >
                {method}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#A69C93]">
          <p>{siteConfig.footerCopyright}</p>
          <div className="flex items-center gap-4">
            <span>{siteConfig.footerBilling}</span>
            <button
              type="button"
              onClick={onResetAgeGate}
              className="text-[#C9A96E] hover:text-[#F5EFE8] underline underline-offset-4 transition-colors cursor-pointer"
            >
              Lock 18+ Gate
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
