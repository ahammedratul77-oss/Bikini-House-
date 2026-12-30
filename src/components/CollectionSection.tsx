import { useEffect, useState } from 'react';
import { LayoutGrid, Rows3, Search, X } from 'lucide-react';
import { ProductCard } from './ProductCard';
import type { FilterKey, Product, SiteConfig, SortOption } from '../types';

export type PriceRangeKey = 'all' | 'under-100' | '100-180' | 'over-180';
export type HighlightTagKey = 'all' | '18+ Vault' | 'Bestseller' | 'Limited' | 'New Arrival' | 'film';

interface CollectionSectionProps {
  products: Product[];
  allCount: number;
  categories: string[];
  categoryCounts: Record<FilterKey, number>;
  activeFilter: FilterKey;
  tagFilter: HighlightTagKey;
  priceFilter: PriceRangeKey;
  searchQuery: string;
  sortBy: SortOption;
  gridCols: 3 | 4;
  wishlistIds: string[];
  siteConfig?: SiteConfig;
  onFilterChange: (filter: FilterKey) => void;
  onTagFilterChange: (tag: HighlightTagKey) => void;
  onPriceFilterChange: (price: PriceRangeKey) => void;
  onSearchChange: (q: string) => void;
  onSortChange: (s: SortOption) => void;
  onGridColsChange: (cols: 3 | 4) => void;
  onToggleWishlist: (id: string) => void;
  onQuickAdd: (product: Product, size: string) => void;
  onOpenDetail: (product: Product) => void;
}

const INITIAL_BATCH = 32;

export function CollectionSection({
  products,
  allCount,
  categories,
  categoryCounts,
  activeFilter,
  tagFilter,
  priceFilter,
  searchQuery,
  sortBy,
  gridCols,
  wishlistIds,
  siteConfig,
  onFilterChange,
  onTagFilterChange,
  onPriceFilterChange,
  onSearchChange,
  onSortChange,
  onGridColsChange,
  onToggleWishlist,
  onQuickAdd,
  onOpenDetail,
}: CollectionSectionProps) {
  const filterTabs: { key: FilterKey; label: string }[] = [
    { key: 'All', label: 'All Pieces' },
    ...categories.map((cat) => ({
      key: cat,
      label: cat === 'Dark Fantasy & Couture' ? 'Dark Fantasy' : cat,
    })),
    { key: 'Saved', label: 'Saved' },
  ];

  const highlightOptions: { key: HighlightTagKey; label: string }[] = [
    { key: 'all', label: 'All Drops' },
    { key: '18+ Vault', label: '18+ Vault' },
    { key: 'Bestseller', label: 'Bestseller' },
    { key: 'Limited', label: 'Limited' },
    { key: 'New Arrival', label: 'New Arrival' },
    { key: 'film', label: '18+ Films' },
  ];

  const hasActiveFilters =
    activeFilter !== 'All' ||
    tagFilter !== 'all' ||
    priceFilter !== 'all' ||
    Boolean(searchQuery.trim());

  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);

  // Reset pagination whenever filter, search, or sort changes
  useEffect(() => {
    setVisibleCount(INITIAL_BATCH);
  }, [activeFilter, tagFilter, priceFilter, searchQuery, sortBy]);

  const showAllAutomatically =
    Boolean(searchQuery.trim()) ||
    activeFilter !== 'All' ||
    tagFilter !== 'all' ||
    priceFilter !== 'all';
  const displayedProducts = showAllAutomatically
    ? products
    : products.slice(0, visibleCount);
  const remainingCount = Math.max(0, products.length - displayedProducts.length);

  return (
    <section id="collection" className="w-full bg-[#0A0909] py-16 lg:py-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Heading row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/12">
          <div>
            <p className="text-[12px] tracking-[0.16em] uppercase text-[#C9A96E] mb-2">
              {siteConfig?.collectionEyebrow || 'Archive & Boutique'}
              <span className="mx-2 text-white/25" aria-hidden="true">·</span>
              <span className="tabular-nums">{allCount} Pieces</span>
            </p>
            <h2 className="font-display text-[clamp(2.1rem,3.6vw,3.2rem)] leading-[1.08] text-[#F5EFE8] font-normal">
              {siteConfig?.collectionTitle || 'The Complete Collection'}
            </h2>
          </div>

          <p className="text-[14px] text-[#A69C93] tabular-nums">
            Showing {displayedProducts.length} of {products.length}{' '}
            {products.length === 1 ? 'piece' : 'pieces'}
            {activeFilter !== 'All' && (
              <>
                <span className="mx-2 text-white/25" aria-hidden="true">·</span>
                <span className="text-[#F5EFE8]">{activeFilter}</span>
              </>
            )}
          </p>
        </div>

        {/* Interactive filter & toolbar */}
        <div className="py-5 space-y-4 border-b border-white/10">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0">
              {filterTabs.map((tab) => {
                const isActive = activeFilter === tab.key;
                const count = categoryCounts[tab.key] ?? 0;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => onFilterChange(tab.key)}
                    className={`px-3.5 py-2 text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[40px] border ${
                      isActive
                        ? 'bg-[#A8162C] border-[#A8162C] text-[#F5EFE8] font-medium'
                        : 'bg-transparent border-transparent text-[#A69C93] hover:text-[#F5EFE8] hover:border-white/15'
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`ml-1.5 tabular-nums text-[12px] ${
                        isActive ? 'text-white/75' : 'text-[#A69C93]/70'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
              <div className="relative flex-1 sm:flex-initial sm:w-52">
                <Search className="w-4 h-4 text-[#A69C93] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search harness, lace, gold..."
                  aria-label="Search collection"
                  className="w-full h-10 pl-9 pr-8 bg-[#141111] text-[13px] text-[#F5EFE8] placeholder:text-[#A69C93]/80 border border-white/12 focus:border-[#D4B276] transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A69C93] hover:text-[#F5EFE8] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={priceFilter}
                onChange={(e) => onPriceFilterChange(e.target.value as PriceRangeKey)}
                aria-label="Filter by price range"
                className="h-10 px-3 bg-[#141111] text-[13px] text-[#F5EFE8] border border-white/12 focus:border-[#D4B276] cursor-pointer"
              >
                <option value="all" className="bg-[#141111]">All Prices</option>
                <option value="under-100" className="bg-[#141111]">Under $100</option>
                <option value="100-180" className="bg-[#141111]">$100 – $180</option>
                <option value="over-180" className="bg-[#141111]">$180+</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label="Sort products"
                className="h-10 px-3 bg-[#141111] text-[13px] text-[#F5EFE8] border border-white/12 focus:border-[#D4B276] cursor-pointer"
              >
                <option value="featured" className="bg-[#141111]">Sort: Featured</option>
                <option value="newest" className="bg-[#141111]">Sort: New Drops</option>
                <option value="price-asc" className="bg-[#141111]">Price: Low to High</option>
                <option value="price-desc" className="bg-[#141111]">Price: High to Low</option>
              </select>

              <div className="hidden lg:flex items-center border border-white/12">
                <button
                  type="button"
                  onClick={() => onGridColsChange(3)}
                  aria-label="3 column editorial grid"
                  className={`h-10 w-10 flex items-center justify-center transition-colors cursor-pointer ${
                    gridCols === 3
                      ? 'bg-[#F5EFE8] text-[#0A0909]'
                      : 'bg-[#141111] text-[#A69C93] hover:text-[#F5EFE8]'
                  }`}
                >
                  <Rows3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onGridColsChange(4)}
                  aria-label="4 column catalog grid"
                  className={`h-10 w-10 flex items-center justify-center transition-colors cursor-pointer ${
                    gridCols === 4
                      ? 'bg-[#F5EFE8] text-[#0A0909]'
                      : 'bg-[#141111] text-[#A69C93] hover:text-[#F5EFE8]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Highlight quick filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/8">
            <div className="flex items-center gap-4 overflow-x-auto pb-0.5">
              {highlightOptions.map((opt) => {
                const active = tagFilter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onTagFilterChange(opt.key)}
                    className={`text-[12px] tracking-[0.06em] whitespace-nowrap shrink-0 pb-1 border-b transition-colors cursor-pointer ${
                      active
                        ? 'border-[#D4B276] text-[#D4B276] font-medium'
                        : 'border-transparent text-[#A69C93] hover:text-[#F5EFE8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  onFilterChange('All');
                  onTagFilterChange('all');
                  onPriceFilterChange('all');
                  onSearchChange('');
                }}
                className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.1em] text-[#FF4260] hover:text-[#F5EFE8] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {displayedProducts.length > 0 ? (
          <>
            <div
              className={`mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 ${
                gridCols === 3 ? 'lg:grid-cols-3 lg:gap-x-8' : 'lg:grid-cols-4 lg:gap-x-6'
              }`}
            >
              {displayedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onQuickAdd={onQuickAdd}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>

            {remainingCount > 0 && (
              <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 32)}
                  className="crimson-glow-btn px-8 py-3.5 bg-[#A8162C] hover:bg-[#D6203C] text-[#F5EFE8] text-[12px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer min-h-[46px] tabular-nums"
                >
                  Load {Math.min(32, remainingCount)} More Pieces
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(products.length)}
                  className="px-7 py-3.5 border border-[#D4B276]/60 hover:border-[#D4B276] hover:bg-[#D4B276] hover:text-[#0A0909] text-[#F5EFE8] text-[12px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer min-h-[46px] tabular-nums"
                >
                  Show All {products.length} Pieces
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="py-24 text-center border-b border-white/10">
            <p className="font-display text-2xl text-[#F5EFE8]">
              {activeFilter === 'Saved'
                ? 'No saved pieces yet'
                : 'No pieces match your filters'}
            </p>
            <p className="text-[14px] text-[#A69C93] mt-2 max-w-md mx-auto">
              {activeFilter === 'Saved'
                ? 'Tap the heart icon on any silhouette to build your personal edit.'
                : `Try adjusting your search or price range, or browse the full ${allCount}-piece collection.`}
            </p>
            <button
              type="button"
              onClick={() => {
                onFilterChange('All');
                onTagFilterChange('all');
                onPriceFilterChange('all');
                onSearchChange('');
              }}
              className="mt-6 px-6 py-3 bg-[#A8162C] text-[#F5EFE8] text-[13px] font-medium hover:bg-[#D6203C] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
