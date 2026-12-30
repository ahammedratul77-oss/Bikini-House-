import { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { SiteConfig } from '../types';

interface AgeGateProps {
  siteConfig: SiteConfig;
  onConfirm: () => void;
}

export function AgeGate({ siteConfig, onConfirm }: AgeGateProps) {
  const [declined, setDeclined] = useState(false);

  const bg = siteConfig.ageGateBg;
  const isCustomVideo = bg.mode === 'custom' && bg.mediaType === 'video' && Boolean(bg.videoUrl);
  const isCustomImage = bg.mode === 'custom' && bg.mediaType === 'image' && Boolean(bg.imageUrl);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050304] text-[#F5EFE8] px-4 py-8 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
    >
      {/* Dramatic velvet crimson background portrait or custom video veil */}
      {isCustomVideo ? (
        <video
          src={bg.videoUrl}
          poster={bg.imageUrl}
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-42 scale-105"
        />
      ) : (
        <img
          src={
            isCustomImage
              ? bg.imageUrl
              : '/assets/aistudio/Red_devil_queen_wearing_bikini_91f81548_5ae56aaf.jpg'
          }
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-top opacity-38 scale-105"
        />
      )}
      <div
        className="animate-aura-pulse pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(218,22,52,0.48)_0%,rgba(8,3,5,0.86)_60%,#050203_100%)]"
        aria-hidden="true"
      />
      <div className="film-grain pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative w-full max-w-[520px] bg-[#0B0407]/90 backdrop-blur-lg border border-[#D6203C]/55 px-7 py-10 sm:px-12 sm:py-12 text-center shadow-[0_0_80px_rgba(193,27,51,0.38)] animate-fade-slide-up">
        <div className="flex justify-center mb-6">
          <BrandLogo
            size="lg"
            showWordmark
            showTag
            primaryText={siteConfig.brandNamePrimary}
            scriptText={siteConfig.brandNameScript}
            tagline={siteConfig.brandTagline}
            customLogoUrl={siteConfig.customLogoUrl}
          />
        </div>

        <div className="w-20 h-px bg-gradient-to-r from-transparent via-[#D4B276] to-transparent mx-auto mb-6" aria-hidden="true" />

        {!declined ? (
          <>
            <p className="text-[11px] tracking-[0.26em] uppercase text-[#D4B276] mb-3">
              {siteConfig.ageGateEyebrow}
            </p>
            <h1
              id="age-gate-title"
              className="font-display text-[clamp(3.2rem,7.5vw,4.8rem)] leading-none font-normal text-[#F5EFE8]"
            >
              {siteConfig.ageGateBadge}
              <em className="italic text-[#FF4260] font-normal">+</em>
            </h1>
            <p className="mt-5 text-[14px] sm:text-[15px] leading-[1.72] text-[#CEC3BA] max-w-[36ch] mx-auto">
              {siteConfig.ageGateMessage}
            </p>

            <div className="mt-8 flex flex-col gap-3">
              <button
                type="button"
                onClick={onConfirm}
                className="crimson-glow-btn w-full h-12 bg-[#A8162C] hover:bg-[#D6203C] text-[#F5EFE8] text-[13px] font-medium tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2.5 cursor-pointer"
              >
                {siteConfig.ageGateCta}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeclined(true)}
                className="w-full h-11 bg-transparent border border-white/15 hover:border-white/35 text-[#A69C93] hover:text-[#F5EFE8] text-[12px] tracking-[0.1em] uppercase transition-colors cursor-pointer"
              >
                Under 18 — Exit
              </button>
            </div>

            <p className="mt-6 flex items-center justify-center gap-2 text-[11px] tracking-[0.06em] text-[#A69C93]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A96E] shrink-0" />
              Discreet matte packaging · Private billing descriptor
            </p>
          </>
        ) : (
          <div className="py-4">
            <h1
              id="age-gate-title"
              className="font-display text-[32px] leading-tight font-normal text-[#F5EFE8]"
            >
              Access Restricted
            </h1>
            <p className="mt-4 text-[14px] leading-[1.7] text-[#B3A89E]">
              You must be 18 or older to enter {siteConfig.brandNamePrimary} {siteConfig.brandNameScript}. Please close this tab or return once eligible.
            </p>
            <button
              type="button"
              onClick={() => setDeclined(false)}
              className="mt-7 px-6 py-3 border border-[#C9A96E]/60 text-[#F5EFE8] hover:bg-[#C9A96E] hover:text-[#0A0909] text-[12px] tracking-[0.1em] uppercase transition-colors cursor-pointer"
            >
              Go Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
