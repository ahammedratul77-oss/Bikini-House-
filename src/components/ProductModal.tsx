import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Ruler,
  ShieldCheck,
  X,
  Zap,
  ZoomIn,
} from 'lucide-react';
import type { Product } from '../types';

interface ProductModalProps {
  product: Product | null;
  relatedProducts: Product[];
  isWishlisted: boolean;
  contactEmail?: string;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToBag: (product: Product, size: string) => void;
  onBuyNow: (product: Product, size: string) => void;
  onToggleWishlist: (id: string) => void;
  onOpenSizeGuide: () => void;
  onPrevProduct?: () => void;
  onNextProduct?: () => void;
}

export function ProductModal({
  product,
  relatedProducts,
  isWishlisted,
  contactEmail = 'ahammedratul77@gmail.com',
  onClose,
  onSelectProduct,
  onAddToBag,
  onBuyNow,
  onToggleWishlist,
  onOpenSizeGuide,
  onPrevProduct,
  onNextProduct,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [openAccordion, setOpenAccordion] = useState<string>('materials');
  const [addedFlash, setAddedFlash] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[1] ?? product.sizes[0]);
      setOpenAccordion('materials');
      setAddedFlash(false);
      setZoomed(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomed) setZoomed(false);
        else onClose();
      } else if (!zoomed && e.key === 'ArrowLeft' && onPrevProduct) {
        onPrevProduct();
      } else if (!zoomed && e.key === 'ArrowRight' && onNextProduct) {
        onNextProduct();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, zoomed, onClose, onPrevProduct, onNextProduct]);

  if (!product) return null;

  const handleAdd = () => {
    if (!selectedSize) return;
    onAddToBag(product, selectedSize);
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1200);
  };

  const handleBuyNow = () => {
    if (!selectedSize) return;
    onBuyNow(product, selectedSize);
  };

  const accordions = [
    {
      id: 'materials',
      title: 'Fabric & Fit',
      body: `${product.fabric}. ${product.fit}.`,
    },
    {
      id: 'care',
      title: 'Care Instructions',
      body: product.care,
    },
    {
      id: 'shipping',
      title: 'Shipping, Payment & Returns',
      body: `Ships discreetly in unmarked matte black packaging under "BH Atelier". Free express shipping over $180. Pay via Cash on Delivery (COD), bKash, Nagad, Rocket, or Visa/Mastercard. 21-day unworn exchange via ${contactEmail}.`,
    },
  ];

  const isVideo = product.mediaType === 'video' && Boolean(product.videoUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-sm p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative w-full h-full sm:h-auto sm:max-h-[92vh] max-w-[1080px] bg-[#110C0E] text-[#F5EFE8] border border-white/12 overflow-y-auto grid grid-cols-1 md:grid-cols-12 animate-fade-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 z-20 w-10 h-10 bg-[#0A0909]/85 hover:bg-[#A8162C] text-[#F5EFE8] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="md:col-span-6 bg-[#181013] flex flex-col relative">
          <div className="w-full aspect-[3/4] md:aspect-auto md:h-full md:min-h-[600px] overflow-hidden bg-black flex items-center justify-center relative group">
            {isVideo ? (
              <video
                src={product.videoUrl}
                poster={product.image}
                controls
                autoPlay
                loop
                playsInline
                className="w-full h-full object-contain bg-black"
              />
            ) : (
              <>
                <img
                  src={product.image}
                  alt={`${product.name} in ${product.color}`}
                  referrerPolicy="no-referrer"
                  onClick={() => setZoomed(true)}
                  className="w-full h-full object-cover object-top cursor-zoom-in transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <button
                  type="button"
                  onClick={() => setZoomed(true)}
                  aria-label="Zoom image"
                  className="absolute bottom-3.5 right-3.5 h-9 px-3 bg-black/65 hover:bg-[#A8162C] border border-white/20 text-[#F5EFE8] text-[11px] uppercase tracking-[0.08em] inline-flex items-center gap-1.5 backdrop-blur-sm transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  Zoom
                </button>
              </>
            )}

            {onPrevProduct && (
              <button
                type="button"
                onClick={onPrevProduct}
                aria-label="Previous look"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/55 hover:bg-[#A8162C] border border-white/20 text-[#F5EFE8] flex items-center justify-center transition-colors backdrop-blur-sm cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {onNextProduct && (
              <button
                type="button"
                onClick={onNextProduct}
                aria-label="Next look"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/55 hover:bg-[#A8162C] border border-white/20 text-[#F5EFE8] flex items-center justify-center transition-colors backdrop-blur-sm cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        <div className="md:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7">
          <div>
            <p className="text-[12px] tracking-[0.12em] uppercase text-[#D4B276] pr-10">
              {product.category}
              <span className="mx-2 text-white/25" aria-hidden="true">·</span>
              <span className="font-mono text-[#A69C93]">{product.sku}</span>
            </p>

            <h2 className="font-display text-[28px] sm:text-[36px] leading-[1.08] text-[#F5EFE8] font-normal mt-2">
              {product.name}
            </h2>

            <div className="mt-4 flex items-center justify-between pb-5 border-b border-white/12">
              <div className="flex items-baseline gap-3">
                <p className="text-[24px] font-medium text-[#F5EFE8] tabular-nums">
                  ${product.price}
                </p>
                {product.tag && (
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#FF4260]">
                    {product.tag}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-[13px] text-[#A69C93]">
                <span
                  className="w-3 h-3 rounded-full border border-white/25"
                  style={{ backgroundColor: product.colorHex }}
                  aria-hidden="true"
                />
                <span>{product.color}</span>
              </div>
            </div>

            <p className="mt-5 text-[14px] sm:text-[15px] leading-[1.68] text-[#B8ABA2]">
              {product.description}
            </p>

            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#F5EFE8]">
                  Select Size: <span className="text-[#D4B276] ml-1">{selectedSize}</span>
                </span>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="inline-flex items-center gap-1.5 text-[12px] text-[#A69C93] hover:text-[#D4B276] underline underline-offset-4 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Size Guide
                </button>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`h-11 text-[13px] font-medium border transition-colors tabular-nums cursor-pointer ${
                        active
                          ? 'bg-[#F5EFE8] text-[#0A0909] border-[#F5EFE8]'
                          : 'bg-[#181013] text-[#F5EFE8] border-white/15 hover:border-[#D4B276]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="crimson-glow-btn flex-1 h-12 bg-[#A8162C] hover:bg-[#D6203C] text-[#F5EFE8] text-[13px] font-medium tracking-[0.08em] uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {addedFlash ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added to Bag
                    </>
                  ) : (
                    <>Add to Bag — ${product.price}</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from saved' : 'Save piece'}
                  className="w-12 h-12 border border-white/15 hover:border-[#D4B276] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWishlisted ? 'fill-[#FF4260] text-[#FF4260]' : 'text-[#F5EFE8]'
                    }`}
                  />
                </button>
              </div>
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full h-11 bg-[#F5EFE8] hover:bg-[#D4B276] text-[#0A0909] text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                Buy Now — Instant Checkout
              </button>
            </div>

            {/* Quiet discreet guarantee line */}
            <div className="mt-5 py-3 px-3.5 bg-[#170F12] border border-white/10 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#BFB3A9]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D4B276] shrink-0" />
                Unmarked Matte Packaging
              </span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span>COD · bKash · Nagad · Rocket · Card</span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span>Use code <strong className="text-[#D4B276]">VIP10</strong> for 10% off</span>
            </div>

            <div className="mt-6 border-t border-white/12">
              {accordions.map((item) => {
                const isOpen = openAccordion === item.id;
                return (
                  <div key={item.id} className="border-b border-white/12">
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? '' : item.id)}
                      className="w-full py-3.5 flex items-center justify-between text-left text-[13px] font-medium text-[#F5EFE8] cursor-pointer"
                    >
                      <span>{item.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#A69C93] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-[13px] leading-[1.6] text-[#A69C93]">
                        {item.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {relatedProducts.length > 0 && (
            <div className="pt-4 border-t border-white/12">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#D4B276] mb-3">
                Pair or Explore More in {product.category}
              </p>
              <div className="grid grid-cols-4 gap-2.5">
                {relatedProducts.slice(0, 4).map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectProduct(rel)}
                    title={`${rel.name} — $${rel.price}`}
                    className="group text-left cursor-pointer"
                  >
                    <div className="w-full aspect-[3/4] bg-[#181414] border border-white/10 overflow-hidden">
                      <img
                        src={rel.image}
                        alt={rel.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <span className="block text-[11px] text-[#E6DDD5] truncate mt-1.5 group-hover:text-[#D4B276]">
                      {rel.name}
                    </span>
                    <span className="block text-[11px] text-[#A69C93] tabular-nums">
                      ${rel.price}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Full-screen image zoom lightbox */}
      {zoomed && !isVideo && (
        <div
          className="fixed inset-0 z-[95] bg-black/95 flex items-center justify-center p-4 sm:p-8 cursor-zoom-out"
          onClick={(e) => {
            e.stopPropagation();
            setZoomed(false);
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setZoomed(false);
            }}
            aria-label="Close zoom preview"
            className="absolute top-4 right-4 w-11 h-11 bg-[#140D0F] hover:bg-[#A8162C] border border-white/25 text-[#F5EFE8] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[92vh] object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
