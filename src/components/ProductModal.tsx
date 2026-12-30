import { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Heart, Ruler, X } from 'lucide-react';
import type { Product } from '../types';

interface ProductModalProps {
  product: Product | null;
  relatedProducts: Product[];
  isWishlisted: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToBag: (product: Product, size: string) => void;
  onToggleWishlist: (id: string) => void;
  onOpenSizeGuide: () => void;
  onPrevProduct?: () => void;
  onNextProduct?: () => void;
}

export function ProductModal({
  product,
  relatedProducts,
  isWishlisted,
  onClose,
  onSelectProduct,
  onAddToBag,
  onToggleWishlist,
  onOpenSizeGuide,
  onPrevProduct,
  onNextProduct,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [openAccordion, setOpenAccordion] = useState<string>('materials');
  const [addedFlash, setAddedFlash] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[1] ?? product.sizes[0]);
      setOpenAccordion('materials');
      setAddedFlash(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && onPrevProduct) onPrevProduct();
      else if (e.key === 'ArrowRight' && onNextProduct) onNextProduct();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose, onPrevProduct, onNextProduct]);

  if (!product) return null;

  const handleAdd = () => {
    if (!selectedSize) return;
    onAddToBag(product, selectedSize);
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1200);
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
      title: 'Shipping & Returns',
      body: 'Complimentary express shipping in discreet packaging on orders over $180. Unworn pieces with original hygiene liners intact may be exchanged or returned within 21 days.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative w-full h-full sm:h-auto sm:max-h-[90vh] max-w-[1060px] bg-[#110F0F] text-[#F5EFE8] border border-white/12 overflow-y-auto grid grid-cols-1 md:grid-cols-12 animate-fade-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 z-10 w-10 h-10 bg-[#0A0909]/80 hover:bg-[#9E1B28] text-[#F5EFE8] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="md:col-span-6 bg-[#181414] flex flex-col relative">
          <div className="w-full aspect-[3/4] md:aspect-auto md:h-full md:min-h-[580px] overflow-hidden bg-black flex items-center justify-center relative">
            {product.mediaType === 'video' && product.videoUrl ? (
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
              <img
                src={product.image}
                alt={`${product.name} in ${product.color}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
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

        <div className="md:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8">
          <div>
            <p className="text-[12px] tracking-[0.1em] uppercase text-[#C9A96E] pr-10">
              {product.category}
              <span className="mx-2 text-white/25" aria-hidden="true">·</span>
              <span className="font-mono text-[#A69C93]">{product.sku}</span>
            </p>

            <h2 className="font-display text-[28px] sm:text-[36px] leading-[1.1] text-[#F5EFE8] font-normal mt-2">
              {product.name}
            </h2>

            <div className="mt-4 flex items-center justify-between pb-5 border-b border-white/12">
              <p className="text-[22px] font-medium text-[#F5EFE8] tabular-nums">
                ${product.price}
              </p>
              <div className="flex items-center gap-2 text-[13px] text-[#A69C93]">
                <span
                  className="w-3 h-3 rounded-full border border-white/25"
                  style={{ backgroundColor: product.colorHex }}
                  aria-hidden="true"
                />
                <span>{product.color}</span>
              </div>
            </div>

            <p className="mt-5 text-[14px] sm:text-[15px] leading-[1.68] text-[#A69C93]">
              {product.description}
            </p>

            <div className="mt-7">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#F5EFE8]">
                  Select Size: <span className="text-[#C9A96E] ml-1">{selectedSize}</span>
                </span>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="inline-flex items-center gap-1.5 text-[12px] text-[#A69C93] hover:text-[#C9A96E] underline underline-offset-4 cursor-pointer"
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
                          : 'bg-[#181414] text-[#F5EFE8] border-white/15 hover:border-[#C9A96E]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 h-12 bg-[#9E1B28] hover:bg-[#C12B3A] text-[#F5EFE8] text-[13px] font-medium tracking-[0.06em] uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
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
                className="w-12 h-12 border border-white/15 hover:border-[#C9A96E] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? 'fill-[#E04F5F] text-[#E04F5F]' : 'text-[#F5EFE8]'
                  }`}
                />
              </button>
            </div>

            <div className="mt-8 border-t border-white/12">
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
              <p className="text-[11px] uppercase tracking-[0.1em] text-[#C9A96E] mb-3">
                More from {product.category}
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
                    <span className="block text-[11px] text-[#A69C93] truncate mt-1 group-hover:text-[#F5EFE8]">
                      ${rel.price}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
