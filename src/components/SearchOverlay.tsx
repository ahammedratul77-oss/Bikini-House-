import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import type { Product } from '../types';

interface SearchOverlayProps {
  open: boolean;
  query: string;
  products: Product[];
  onQueryChange: (q: string) => void;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function SearchOverlay({
  open,
  query,
  products,
  onQueryChange,
  onClose,
  onSelectProduct,
}: SearchOverlayProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const results = q
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.color.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q)
      )
    : products.slice(0, 6);

  const suggestions = ['Harness', 'Flame', 'Rhinestone', 'Lace', 'Cherry', 'Mermaid', 'Crystal'];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Search collection"
      onClick={onClose}
    >
      <div
        className="w-full bg-[#100E0E] border-b border-white/15 animate-fade-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6">
          <div className="flex items-center gap-4 border-b border-[#C9A96E]/60 pb-3">
            <Search className="w-5 h-5 text-[#C9A96E] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search bikinis, velvet, metallic, sheer tulle, colors..."
              className="flex-1 bg-transparent text-[18px] sm:text-[22px] font-display text-[#F5EFE8] placeholder:text-[#A69C93]/60 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                className="text-[12px] text-[#A69C93] hover:text-[#F5EFE8] cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="p-1 text-[#F5EFE8] hover:text-[#C9A96E] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <span className="text-[12px] text-[#A69C93] mr-1">Popular:</span>
            {suggestions.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onQueryChange(term)}
                className="px-2.5 py-1 text-[12px] text-[#F5EFE8] bg-white/5 border border-white/10 hover:bg-[#9E1B28] hover:border-[#9E1B28] transition-colors cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>

          <div className="mt-6">
            <p className="text-[12px] text-[#A69C93] mb-4 tabular-nums">
              {q ? `${results.length} matches for "${query}"` : 'Featured highlights'}
            </p>
            {results.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 max-h-[55vh] overflow-y-auto pb-2">
                {results.slice(0, 12).map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(product);
                      onClose();
                    }}
                    className="group text-left cursor-pointer"
                  >
                    <div className="w-full aspect-[3/4] bg-[#181414] border border-white/10 overflow-hidden">
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <p className="text-[12px] font-medium text-[#F5EFE8] truncate mt-2 group-hover:text-[#C9A96E]">
                      {product.name}
                    </p>
                    <p className="text-[12px] text-[#A69C93] tabular-nums">
                      ${product.price}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="py-8 text-[14px] text-[#A69C93]">
                No pieces found matching &ldquo;{query}&rdquo;. Try another color or fabric.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
