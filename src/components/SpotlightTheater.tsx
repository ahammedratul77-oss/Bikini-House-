import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Pause,
  Play,
  ShoppingBag,
  Shuffle,
  X,
} from 'lucide-react';
import type { Product } from '../types';

interface SpotlightTheaterProps {
  open: boolean;
  products: Product[];
  initialProductId?: string | null;
  wishlistIds: string[];
  onClose: () => void;
  onToggleWishlist: (id: string) => void;
  onInspectProduct: (product: Product) => void;
}

const SLIDE_DURATION_MS = 5200;

export function SpotlightTheater({
  open,
  products,
  initialProductId,
  wishlistIds,
  onClose,
  onToggleWishlist,
  onInspectProduct,
}: SpotlightTheaterProps) {
  const [shuffled, setShuffled] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [index, setIndex] = useState(0);

  const orderedProducts = useMemo(() => {
    if (!shuffled) return products;
    const copy = [...products];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(((i * 9301 + 49297) % 233280) / 233280 * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [products, shuffled]);

  useEffect(() => {
    if (!open || orderedProducts.length === 0) return;
    if (initialProductId) {
      const foundIdx = orderedProducts.findIndex((p) => p.id === initialProductId);
      setIndex(foundIdx >= 0 ? foundIdx : 0);
    } else {
      setIndex(0);
    }
    setPlaying(true);
  }, [open, initialProductId, orderedProducts]);

  const goNext = useCallback(() => {
    if (orderedProducts.length === 0) return;
    setIndex((prev) => (prev + 1) % orderedProducts.length);
  }, [orderedProducts.length]);

  const goPrev = useCallback(() => {
    if (orderedProducts.length === 0) return;
    setIndex((prev) => (prev - 1 + orderedProducts.length) % orderedProducts.length);
  }, [orderedProducts.length]);

  useEffect(() => {
    if (!open || !playing || orderedProducts.length <= 1) return;
    const timer = window.setInterval(goNext, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [open, playing, orderedProducts.length, goNext]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose, goNext, goPrev]);

  if (!open || orderedProducts.length === 0) return null;

  const current = orderedProducts[index % orderedProducts.length];
  const isSaved = wishlistIds.includes(current.id);

  return (
    <div
      className="fixed inset-0 z-[95] bg-[#050203] text-[#F5EFE8] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="After-Dark Slideshow Theater"
    >
      {/* Ambient blurred velvet crimson backdrop matching current slide */}
      <img
        key={`bg-${current.id}`}
        src={current.image}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-3xl opacity-32 transition-opacity duration-700"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(195,18,46,0.22)_0%,rgba(5,2,3,0.88)_68%,#050203_100%)]"
        aria-hidden="true"
      />

      {/* Top progress bar */}
      <div className="relative z-10 h-1 w-full bg-white/10">
        {playing && (
          <div
            key={`bar-${current.id}-${index}`}
            style={{ ['--reel-duration' as string]: `${SLIDE_DURATION_MS}ms` }}
            className="reel-progress-bar h-full w-full bg-gradient-to-r from-[#9E1B28] via-[#FF3B5C] to-[#D4B276]"
          />
        )}
      </div>

      {/* Header controls */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-8 py-4 border-b border-white/10 bg-black/35 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/logo-mark.png?v=2"
            alt=""
            className="w-8 h-8 rounded-full object-cover shrink-0 shadow-[0_0_14px_rgba(214,32,60,0.6)]"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-mono tracking-[0.22em] uppercase text-[#D4B276] truncate">
              18+ After-Dark Reel
            </p>
            <p className="text-[12px] text-[#A69C93] tabular-nums">
              {String(index + 1).padStart(2, '0')} / {String(orderedProducts.length).padStart(2, '0')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShuffled((s) => !s)}
            aria-label="Toggle shuffle"
            title="Shuffle Reel"
            className={`h-10 w-10 flex items-center justify-center border transition-colors cursor-pointer ${
              shuffled
                ? 'bg-[#A8162C] border-[#D4B276] text-[#F5EFE8]'
                : 'bg-white/[0.04] border-white/15 text-[#A69C93] hover:text-[#F5EFE8]'
            }`}
          >
            <Shuffle className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause reel' : 'Play reel'}
            className="h-10 w-10 flex items-center justify-center border border-white/15 bg-white/[0.04] hover:bg-[#A8162C] hover:border-[#A8162C] text-[#F5EFE8] transition-colors cursor-pointer"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close slideshow"
            className="h-10 w-10 flex items-center justify-center border border-white/20 bg-black/50 hover:bg-[#A8162C] hover:border-[#A8162C] text-[#F5EFE8] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main full-bleed center stage */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-3 sm:px-10 py-4 min-h-0">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous look"
          className="absolute left-3 sm:left-6 z-20 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center bg-black/55 hover:bg-[#A8162C] border border-white/20 text-[#F5EFE8] transition-colors cursor-pointer backdrop-blur-sm"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="relative h-full max-h-[72vh] aspect-[3/4] max-w-full overflow-hidden border border-[#D4B276]/35 shadow-[0_0_60px_rgba(214,32,60,0.38)] bg-[#120A0C]">
          {current.mediaType === 'video' && current.videoUrl ? (
            <video
              key={`stage-vid-${current.id}`}
              src={current.videoUrl}
              poster={current.image}
              autoPlay
              loop
              playsInline
              controls
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <img
              key={`stage-${current.id}`}
              src={current.image}
              alt={`${current.name} in ${current.color}`}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover object-top ${
                playing ? 'animate-ken-burns-theater' : ''
              }`}
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050203]/70 via-transparent to-transparent" />
          {(current.mediaType === 'video' || current.tag) && (
            <span className="pointer-events-none absolute top-4 left-4 px-2.5 py-1 bg-black/75 border border-[#D4B276]/45 text-[#D4B276] text-[10px] tracking-[0.16em] uppercase backdrop-blur-sm">
              {current.mediaType === 'video' ? '18+ Film' : current.tag}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next look"
          className="absolute right-3 sm:right-6 z-20 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center bg-black/55 hover:bg-[#A8162C] border border-white/20 text-[#F5EFE8] transition-colors cursor-pointer backdrop-blur-sm"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Bottom caption & action bar */}
      <div className="relative z-10 px-4 sm:px-8 py-5 border-t border-white/10 bg-black/55 backdrop-blur-md">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#D4B276]">
              {current.category} · {current.color}
            </p>
            <h2 className="font-display italic text-[24px] sm:text-[30px] text-[#F5EFE8] leading-tight truncate">
              {current.name}
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-display text-[22px] text-[#F5EFE8] tabular-nums pr-2">
              ${current.price}
            </span>
            <button
              type="button"
              onClick={() => onToggleWishlist(current.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save look'}
              className="h-11 w-11 flex items-center justify-center border border-white/20 bg-white/[0.04] hover:border-[#D6203C] transition-colors cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  isSaved ? 'fill-[#FF3B5C] text-[#FF3B5C]' : 'text-[#F5EFE8]'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onInspectProduct(current);
              }}
              className="crimson-glow-btn h-11 px-6 bg-[#A8162C] hover:bg-[#D6203C] text-[#F5EFE8] text-[12px] font-medium tracking-[0.12em] uppercase inline-flex items-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Shop Look
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
