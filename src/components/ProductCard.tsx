import { useRef, useState } from 'react';
import { Heart, Play, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onQuickAdd: (product: Product, size: string) => void;
  onOpenDetail: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickAdd,
  onOpenDetail,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isVideo = product.mediaType === 'video' && Boolean(product.videoUrl);

  const handleMouseEnter = () => {
    if (isVideo && videoRef.current) {
      void videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    if (isVideo && videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <article
      className="group flex flex-col h-full"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Uniform portrait frame with crimson velvet halo on hover */}
      <div className="lust-card relative w-full aspect-[3/4] bg-[#140D0F] border border-white/10 overflow-hidden">
        {isVideo ? (
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="block w-full h-full cursor-pointer text-left relative"
            aria-label={`Watch video for ${product.name}`}
          >
            <video
              ref={videoRef}
              src={product.videoUrl}
              poster={product.image}
              muted
              loop
              playsInline
              preload="metadata"
              className="w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.05]"
            />
            <span className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/55 border border-[#D4B276]/75 flex items-center justify-center group-hover:opacity-0 transition-opacity backdrop-blur-sm">
              <Play className="w-4 h-4 fill-[#F5EFE8] text-[#F5EFE8] ml-0.5" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0507]/75 via-transparent to-transparent opacity-85 group-hover:opacity-95 transition-opacity pointer-events-none" />
          </button>
        ) : !imgError ? (
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="block w-full h-full cursor-pointer text-left"
            aria-label={`View details for ${product.name}`}
          >
            <img
              src={product.image}
              alt={`${product.name} in ${product.color}`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.065] group-hover:brightness-[1.06] group-hover:contrast-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0507]/75 via-transparent to-transparent opacity-85 group-hover:opacity-95 transition-opacity pointer-events-none" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#181414] cursor-pointer"
          >
            <ShoppingBag className="w-8 h-8 text-[#A69C93] mb-3" />
            <span className="font-display text-lg text-[#F5EFE8]">{product.name}</span>
            <span className="text-xs text-[#A69C93] mt-1">{product.color}</span>
          </button>
        )}

        {/* Single quiet unboxed tag */}
        {(isVideo || product.tag) && (
          <span className="pointer-events-none absolute top-3 left-3 px-2 py-1 bg-[#0A0909]/80 backdrop-blur-sm text-[#C9A96E] border border-[#C9A96E]/30 text-[10px] tracking-[0.12em] uppercase">
            {isVideo ? '18+ Film' : product.tag}
          </span>
        )}

        {/* Save to wishlist button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          className="absolute top-3 right-3 w-9 h-9 bg-[#0A0909]/70 backdrop-blur-sm hover:bg-[#9E1B28] border border-white/10 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isWishlisted ? 'fill-[#E04F5F] text-[#E04F5F]' : 'text-[#F5EFE8]'
            }`}
          />
        </button>

        {/* Subtle mobile quick-add button (visible on touch viewports without hover) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(product, product.sizes[1] ?? product.sizes[0]);
          }}
          aria-label={`Quick add ${product.name}`}
          className="lg:hidden absolute bottom-2.5 right-2.5 h-9 px-3 bg-[#0A0909]/85 hover:bg-[#A8162C] border border-[#D4B276]/55 text-[#F5EFE8] text-[11px] font-medium uppercase tracking-[0.08em] inline-flex items-center gap-1.5 backdrop-blur-sm transition-colors cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5 text-[#D4B276]" />
          <span>Add</span>
        </button>

        {/* Smoked-glass quick-size hover strip (desktop) */}
        <div className="hidden lg:block absolute inset-x-0 bottom-0 p-2.5 bg-[#0A0507]/94 backdrop-blur-md border-t border-[#D4B276]/30 translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-200 ease-out">
          <p className="text-[10px] text-[#D4B276] tracking-[0.14em] uppercase text-center mb-1.5">
            Quick Add Size
          </p>
          <div className="flex items-center justify-center gap-1 flex-wrap">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onQuickAdd(product, size)}
                className="min-w-[36px] px-2 py-1.5 text-[11px] font-medium text-[#F5EFE8] bg-white/5 hover:bg-[#A8162C] border border-white/15 hover:border-[#D4B276]/70 transition-colors tabular-nums cursor-pointer"
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Aligned metadata footer */}
      <div className="pt-3.5 flex flex-col flex-1 justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.1em] text-[#A69C93]">
            <span className="truncate">{product.category}</span>
            {product.tag === 'Limited' && (
              <span className="text-[#FF4260] shrink-0 font-mono text-[10px]">Rare</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="text-left mt-1 text-[15px] font-medium text-[#F5EFE8] hover:text-[#D4B276] transition-colors leading-snug cursor-pointer"
          >
            {product.name}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
              style={{ backgroundColor: product.colorHex }}
              aria-hidden="true"
            />
            <span className="text-[12px] text-[#A69C93] truncate">{product.color}</span>
          </div>
          <span className="text-[15px] font-medium text-[#F5EFE8] tabular-nums shrink-0">
            ${product.price}
          </span>
        </div>
      </div>
    </article>
  );
}
