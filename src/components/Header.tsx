import { useState } from 'react';
import { Flame, Menu, MousePointerClick, SlidersHorizontal, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { AmbienceMode, FilterKey, SiteConfig } from '../types';

interface HeaderProps {
  cartCount: number;
  activeFilter: FilterKey;
  ambience: AmbienceMode;
  siteConfig: SiteConfig;
  onToggleAmbience: () => void;
  onSelectNav: (filter: FilterKey, targetId?: string) => void;
  onOpenSearch: () => void;
  onOpenBag: () => void;
  onOpenAdmin: () => void;
  onOpenBuilder?: () => void;
}

export function Header({
  cartCount,
  activeFilter,
  ambience,
  siteConfig,
  onToggleAmbience,
  onSelectNav,
  onOpenSearch,
  onOpenBag,
  onOpenAdmin,
  onOpenBuilder,
}: HeaderProps) {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks: { label: string; filter: FilterKey; targetId: string }[] = [
    { label: siteConfig.navLabels.couture, filter: 'Dark Fantasy & Couture', targetId: 'vault' },
    { label: siteConfig.navLabels.swimwear, filter: 'Signature Bikinis', targetId: 'collection' },
    { label: siteConfig.navLabels.metallic, filter: 'Metallic & Luxe', targetId: 'collection' },
    { label: siteConfig.navLabels.intimates, filter: 'Intimates & Lace', targetId: 'collection' },
  ];

  const handleLinkClick = (filter: FilterKey, targetId: string) => {
    setMobileMenuOpen(false);
    onSelectNav(filter, targetId);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#070506]/90 backdrop-blur-md border-b border-[#A8162C]/35 transition-colors duration-500">
      {siteConfig.showAnnouncement && bannerVisible && (
        <div className="w-full h-9 bg-gradient-to-r from-[#5E0C17] via-[#A8162C] to-[#5E0C17] text-[#F5EFE8] flex items-center justify-center px-10 relative">
          <p className="text-[12px] tracking-[0.07em] whitespace-nowrap truncate">
            {siteConfig.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Custom silhouette emblem + wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('All', 'top');
          }}
          className="hover:opacity-90 transition-opacity shrink-0"
          aria-label={`${siteConfig.brandNamePrimary} ${siteConfig.brandNameScript} home`}
        >
          <BrandLogo
            size="md"
            showWordmark
            primaryText={siteConfig.brandNamePrimary}
            scriptText={siteConfig.brandNameScript}
            tagline={siteConfig.brandTagline}
            customLogoUrl={siteConfig.customLogoUrl}
          />
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = link.targetId === 'collection' && activeFilter === link.filter;
            return (
              <button
                key={link.label}
                type="button"
                onClick={() => handleLinkClick(link.filter, link.targetId)}
                className={`text-[13px] tracking-[0.05em] whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b ${
                  isActive
                    ? 'text-[#F5EFE8] font-medium border-[#D4B276]'
                    : 'text-[#A69C93] hover:text-[#F5EFE8] border-transparent hover:border-[#D4B276]/60'
                }`}
              >
                {link.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenSearch}
            className="text-[13px] tracking-[0.05em] text-[#A69C93] hover:text-[#F5EFE8] whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b border-transparent hover:border-[#D4B276]/60"
          >
            {siteConfig.navLabels.search}
          </button>
        </nav>

        {/* Zone 3: Ambience toggle + Admin Studio shortcut + primary Bag action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleAmbience}
            aria-label={ambience === 'crimson' ? 'Switch to Obsidian Noir lighting' : 'Switch to Crimson Chamber lighting'}
            title={ambience === 'crimson' ? 'Crimson Chamber On (Click for Obsidian)' : 'Obsidian Noir (Click for Crimson Chamber)'}
            className={`h-10 w-10 flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
              ambience === 'crimson'
                ? 'border-[#D6203C]/70 bg-[#A8162C]/25 text-[#FF4260] hover:bg-[#A8162C] hover:text-[#F5EFE8]'
                : 'border-white/15 bg-white/[0.03] text-[#D4B276] hover:bg-[#A8162C] hover:border-[#A8162C] hover:text-[#F5EFE8]'
            }`}
          >
            <Flame className="w-4 h-4" />
          </button>
          {onOpenBuilder && (
            <button
              type="button"
              onClick={onOpenBuilder}
              aria-label="Launch Live Visual Builder"
              title="Edit Page Live — Click any part to customize"
              className="h-10 w-10 flex items-center justify-center border border-[#D4B276]/50 bg-[#D4B276]/10 hover:bg-[#D4B276] text-[#D4B276] hover:text-[#050304] transition-colors cursor-pointer shrink-0"
            >
              <MousePointerClick className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="Open Admin Studio"
            title="Admin Studio — Upload & Manage Collections"
            className="h-10 w-10 flex items-center justify-center border border-white/15 bg-white/[0.03] hover:bg-[#A8162C] hover:border-[#A8162C] text-[#D4B276] hover:text-[#F5EFE8] transition-colors cursor-pointer shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenBag}
            className="px-4 py-2 text-[13px] font-medium tracking-[0.04em] text-[#0A0909] bg-[#F5EFE8] hover:bg-[#D4B276] transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer min-h-[40px]"
          >
            {siteConfig.navLabels.bag} ({cartCount})
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-2 text-[#F5EFE8] min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {mobileMenuOpen && (
        <nav aria-label="Mobile" className="md:hidden border-t border-white/10 bg-[#100E0E] px-4 py-4 flex flex-col gap-1">
          {navLinks.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => handleLinkClick(link.filter, link.targetId)}
              className="text-left py-3 px-2 text-[15px] text-[#F5EFE8] border-b border-white/10 cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenSearch();
            }}
            className="text-left py-3 px-2 text-[15px] text-[#F5EFE8] border-b border-white/10 cursor-pointer"
          >
            Search Collection
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAdmin();
            }}
            className="text-left py-3 px-2 text-[15px] text-[#C9A96E] cursor-pointer"
          >
            Admin Studio (Add Files)
          </button>
        </nav>
      )}
    </header>
  );
}
