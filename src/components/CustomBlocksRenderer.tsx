import { useState } from 'react';
import { ArrowRight, ChevronDown, Pencil, Play } from 'lucide-react';
import type { BlockPosition, CustomBlock } from '../types';

interface CustomBlocksRendererProps {
  blocks: CustomBlock[];
  position: BlockPosition;
  builderMode?: boolean;
  activeTarget?: string | null;
  onSelectBlock?: (blockId: string) => void;
  onAction?: (action: NonNullable<CustomBlock['buttonAction']>, url?: string) => void;
}

const PAD_CLS = {
  sm: 'py-8 lg:py-12',
  md: 'py-14 lg:py-20',
  lg: 'py-20 lg:py-28',
};

const HEIGHT_CLS = {
  sm: 'min-h-[280px] lg:min-h-[340px]',
  md: 'min-h-[420px] lg:min-h-[520px]',
  lg: 'min-h-[560px] lg:min-h-[680px]',
};

const COL_CLS = {
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-2 lg:grid-cols-4',
};

function FaqAccordion({ items, accent }: { items: NonNullable<CustomBlock['faqItems']>; accent: string }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  return (
    <div className="divide-y divide-white/12 border-y border-white/12 max-w-3xl mx-auto">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <span className="font-display text-[20px] sm:text-[22px] text-[#F5EFE8] group-hover:text-[#D4B276] transition-colors">
                {item.question}
              </span>
              <ChevronDown
                className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                style={{ color: accent }}
              />
            </button>
            {isOpen && (
              <p className="pb-5 text-[14px] leading-[1.7] text-[#B8AEA5] whitespace-pre-line">
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function CustomBlocksRenderer({
  blocks,
  position,
  builderMode = false,
  activeTarget = null,
  onSelectBlock,
  onAction,
}: CustomBlocksRendererProps) {
  const matching = blocks.filter((b) => b.position === position && (b.enabled || builderMode));
  if (matching.length === 0) return null;

  const triggerBtn = (action: CustomBlock['buttonAction'], url?: string) => {
    if (!action) return;
    if (onAction) onAction(action, url);
  };

  return (
    <>
      {matching.map((block) => {
        const pad = PAD_CLS[block.paddingY ?? 'md'];
        const align = block.textAlign ?? 'center';
        const alignCls =
          align === 'left' ? 'text-left items-start' : align === 'right' ? 'text-right items-end' : 'text-center items-center';
        const bg = block.bgColor || '#0D0608';
        const accent = block.accentColor || '#D4B276';
        const text = block.textColor || '#F5EFE8';
        const isActive = activeTarget === `block:${block.id}`;

        const renderInner = () => {
          switch (block.type) {
            case 'spacer':
              return (
                <div
                  className={
                    block.height === 'sm' ? 'py-6' : block.height === 'lg' ? 'py-16' : 'py-10'
                  }
                >
                  <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center gap-4">
                    <span className="h-px flex-1 bg-white/15" />
                    {block.title && (
                      <span
                        className="font-mono text-[11px] uppercase tracking-[0.2em]"
                        style={{ color: accent }}
                      >
                        {block.title}
                      </span>
                    )}
                    <span className="h-px flex-1 bg-white/15" />
                  </div>
                </div>
              );

            case 'announcement': {
              const phrase = block.title || 'Limited 18+ Midnight Drop · Live Now';
              const items = Array(8).fill(phrase);
              return (
                <div
                  className="w-full py-3 border-y border-white/12 overflow-hidden"
                  style={{ backgroundColor: bg }}
                >
                  <div className="marquee-track flex items-center gap-10">
                    {items.map((txt, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-6 text-[12px] font-mono uppercase tracking-[0.18em] whitespace-nowrap"
                        style={{ color: accent }}
                      >
                        {txt}
                        <span className="text-white/25">/</span>
                      </span>
                    ))}
                  </div>
                </div>
              );
            }

            case 'heading':
              return (
                <div className={`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 ${pad}`}>
                  <div className={`flex flex-col ${alignCls} max-w-4xl ${align === 'center' ? 'mx-auto' : align === 'right' ? 'ml-auto' : ''}`}>
                    {block.eyebrow && (
                      <p
                        className="text-[12px] font-mono uppercase tracking-[0.18em] mb-3"
                        style={{ color: accent }}
                      >
                        {block.eyebrow}
                      </p>
                    )}
                    <h2
                      className="font-display text-[clamp(2rem,4vw,3.6rem)] leading-[1.06] font-normal text-balance"
                      style={{ color: text }}
                    >
                      {block.title || 'Custom Editorial Section'}{' '}
                      {block.accentWord && (
                        <em className="italic font-normal" style={{ color: accent }}>
                          {block.accentWord}
                        </em>
                      )}
                    </h2>
                    {block.subtitle && (
                      <p className="mt-4 text-[15px] leading-[1.7] text-[#C6BCB3] max-w-[58ch] whitespace-pre-line">
                        {block.subtitle}
                      </p>
                    )}
                    {block.buttonLabel && (
                      <button
                        type="button"
                        onClick={() => triggerBtn(block.buttonAction, block.buttonUrl)}
                        className="mt-7 inline-flex items-center gap-2.5 px-7 py-3.5 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-transform hover:scale-[1.02] cursor-pointer"
                        style={{ backgroundColor: accent === '#D4B276' ? '#A8162C' : accent }}
                      >
                        {block.buttonLabel}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );

            case 'button-cta':
              return (
                <div className={`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 ${pad}`}>
                  <div
                    className={`border border-white/15 p-8 sm:p-12 flex flex-col ${alignCls} gap-5`}
                    style={{ backgroundColor: 'rgba(168,22,44,0.14)' }}
                  >
                    {block.eyebrow && (
                      <span
                        className="text-[11px] font-mono uppercase tracking-[0.18em]"
                        style={{ color: accent }}
                      >
                        {block.eyebrow}
                      </span>
                    )}
                    <h3
                      className="font-display text-[clamp(1.8rem,3.4vw,2.9rem)] leading-[1.1] font-normal max-w-2xl"
                      style={{ color: text }}
                    >
                      {block.title || 'Unlock the After-Dark Vault'}
                    </h3>
                    {block.subtitle && (
                      <p className="text-[14px] text-[#C6BCB3] max-w-xl leading-[1.65]">
                        {block.subtitle}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {block.buttonLabel && (
                        <button
                          type="button"
                          onClick={() => triggerBtn(block.buttonAction, block.buttonUrl)}
                          className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#A8162C] hover:bg-[#D6203C] text-[12px] font-medium uppercase tracking-[0.12em] text-white cursor-pointer transition-colors"
                        >
                          {block.buttonLabel}
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                      {block.secondaryButtonLabel && (
                        <button
                          type="button"
                          onClick={() =>
                            triggerBtn(
                              block.secondaryButtonUrl ? 'url' : 'open-reel',
                              block.secondaryButtonUrl
                            )
                          }
                          className="inline-flex items-center gap-2 px-6 py-3.5 border text-[12px] font-medium uppercase tracking-[0.12em] cursor-pointer transition-colors hover:bg-white/10"
                          style={{ borderColor: accent, color: accent }}
                        >
                          {block.secondaryButtonLabel}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );

            case 'hero-media': {
              const m = block.media;
              const isVideo = m?.mediaType === 'video' && Boolean(m.videoUrl);
              return (
                <div
                  className={`relative w-full ${HEIGHT_CLS[block.height ?? 'md']} overflow-hidden flex items-center`}
                >
                  {isVideo ? (
                    <video
                      src={m?.videoUrl}
                      poster={m?.imageUrl}
                      autoPlay
                      loop
                      muted={m?.muted !== false}
                      playsInline
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : m?.imageUrl ? (
                    <img
                      src={m.imageUrl}
                      alt={block.title || 'Banner'}
                      className="absolute inset-0 w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#2B0810] via-[#0F0507] to-[#050304]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/35" />
                  <div className={`relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 flex flex-col ${alignCls}`}>
                    {block.eyebrow && (
                      <p
                        className="text-[12px] font-mono uppercase tracking-[0.18em] mb-3"
                        style={{ color: accent }}
                      >
                        {block.eyebrow}
                      </p>
                    )}
                    <h2
                      className="font-display text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[1.04] max-w-3xl font-normal"
                      style={{ color: text }}
                    >
                      {block.title || 'Full-Width Spotlight'}{' '}
                      {block.accentWord && (
                        <em className="italic font-normal" style={{ color: accent }}>
                          {block.accentWord}
                        </em>
                      )}
                    </h2>
                    {block.subtitle && (
                      <p className="mt-4 text-[15px] leading-[1.65] text-[#EDE5DE] max-w-xl">
                        {block.subtitle}
                      </p>
                    )}
                    {block.buttonLabel && (
                      <button
                        type="button"
                        onClick={() => triggerBtn(block.buttonAction, block.buttonUrl)}
                        className="mt-7 inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#A8162C] hover:bg-[#D6203C] text-[12px] font-medium uppercase tracking-[0.12em] text-white cursor-pointer"
                      >
                        {block.buttonAction === 'open-reel' && <Play className="w-3.5 h-3.5 fill-current" />}
                        {block.buttonLabel}
                      </button>
                    )}
                  </div>
                </div>
              );
            }

            case 'split': {
              const m = block.media;
              const isVideo = m?.mediaType === 'video' && Boolean(m.videoUrl);
              const mediaFirst = block.imagePosition !== 'right';
              return (
                <div className={`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 ${pad}`}>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    <div className={`lg:col-span-6 ${mediaFirst ? 'lg:order-1' : 'lg:order-2'}`}>
                      <div className="relative aspect-[4/3] bg-black border border-white/15 overflow-hidden">
                        {isVideo ? (
                          <video
                            src={m?.videoUrl}
                            poster={m?.imageUrl}
                            autoPlay
                            loop
                            muted={m?.muted !== false}
                            playsInline
                            controls
                            className="w-full h-full object-cover"
                          />
                        ) : m?.imageUrl ? (
                          <img
                            src={m.imageUrl}
                            alt={block.title || 'Feature media'}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[#140A0D] text-[12px] text-[#A69C93]">
                            Click in Visual Builder to add Photo or Video (up to 1 GB)
                          </div>
                        )}
                      </div>
                    </div>
                    <div className={`lg:col-span-6 space-y-4 ${mediaFirst ? 'lg:order-2' : 'lg:order-1'}`}>
                      {block.eyebrow && (
                        <p
                          className="text-[12px] font-mono uppercase tracking-[0.18em]"
                          style={{ color: accent }}
                        >
                          {block.eyebrow}
                        </p>
                      )}
                      <h2
                        className="font-display text-[clamp(2rem,3.4vw,3.1rem)] leading-[1.08] font-normal"
                        style={{ color: text }}
                      >
                        {block.title || 'Editorial Story Split'}{' '}
                        {block.accentWord && (
                          <em className="italic font-normal" style={{ color: accent }}>
                            {block.accentWord}
                          </em>
                        )}
                      </h2>
                      {block.subtitle && (
                        <p className="text-[15px] leading-[1.7] text-[#C6BCB3] whitespace-pre-line max-w-[50ch]">
                          {block.subtitle}
                        </p>
                      )}
                      {block.buttonLabel && (
                        <button
                          type="button"
                          onClick={() => triggerBtn(block.buttonAction, block.buttonUrl)}
                          className="mt-2 inline-flex items-center gap-2.5 px-6 py-3 bg-[#A8162C] hover:bg-[#D6203C] text-[12px] font-medium uppercase tracking-[0.12em] text-white cursor-pointer"
                        >
                          {block.buttonLabel}
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            }

            case 'gallery': {
              const items = block.gallery ?? [];
              const colCls = COL_CLS[block.columns ?? 3];
              return (
                <div className={`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 ${pad}`}>
                  {(block.eyebrow || block.title) && (
                    <div className={`mb-10 flex flex-col ${alignCls}`}>
                      {block.eyebrow && (
                        <p
                          className="text-[12px] font-mono uppercase tracking-[0.18em] mb-2"
                          style={{ color: accent }}
                        >
                          {block.eyebrow}
                        </p>
                      )}
                      {block.title && (
                        <h2
                          className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-normal"
                          style={{ color: text }}
                        >
                          {block.title}
                        </h2>
                      )}
                    </div>
                  )}
                  {items.length === 0 ? (
                    <div className="p-10 border border-dashed border-white/20 text-center text-[13px] text-[#A69C93]">
                      Empty Gallery — click this block in Visual Builder or Admin Studio to drop photos/videos.
                    </div>
                  ) : (
                    <div className={`grid ${colCls} gap-4 sm:gap-5`}>
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="lust-card relative aspect-[3/4] bg-black border border-white/12 overflow-hidden"
                        >
                          {item.mediaType === 'video' && item.videoUrl ? (
                            <video
                              src={item.videoUrl}
                              poster={item.imageUrl}
                              autoPlay
                              loop
                              muted={item.muted !== false}
                              playsInline
                              controls
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={item.imageUrl}
                              alt={item.caption || 'Gallery item'}
                              className="w-full h-full object-cover object-top"
                            />
                          )}
                          {item.caption && (
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 to-transparent">
                              <span className="text-[12px] text-[#F5EFE8]">{item.caption}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            case 'faq':
              return (
                <div className={`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 ${pad}`}>
                  <div className="text-center mb-10">
                    {block.eyebrow && (
                      <p
                        className="text-[12px] font-mono uppercase tracking-[0.18em] mb-2"
                        style={{ color: accent }}
                      >
                        {block.eyebrow}
                      </p>
                    )}
                    <h2
                      className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-normal"
                      style={{ color: text }}
                    >
                      {block.title || 'Frequently Asked Questions'}
                    </h2>
                  </div>
                  <FaqAccordion items={block.faqItems ?? []} accent={accent} />
                </div>
              );

            default:
              return null;
          }
        };

        return (
          <section
            key={block.id}
            id={`block-${block.id}`}
            className={`relative w-full ${builderMode ? 'builder-region' : ''} ${
              isActive ? 'builder-region-active' : ''
            } ${!block.enabled && builderMode ? 'opacity-45' : ''}`}
            style={{ backgroundColor: bg }}
            onClick={
              builderMode && onSelectBlock
                ? (e) => {
                    e.stopPropagation();
                    onSelectBlock(block.id);
                  }
                : undefined
            }
          >
            {builderMode && (
              <button
                type="button"
                className="builder-badge"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectBlock?.(block.id);
                }}
              >
                <Pencil className="w-3 h-3" />
                {block.type} Block {!block.enabled ? '(Hidden)' : ''}
              </button>
            )}
            {renderInner()}
          </section>
        );
      })}
    </>
  );
}
