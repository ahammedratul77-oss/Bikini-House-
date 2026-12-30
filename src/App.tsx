import { useEffect, useMemo, useRef, useState } from 'react';
import { Pencil, ShoppingBag } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { AgeGate } from './components/AgeGate';
import { BagDrawer } from './components/BagDrawer';
import {
  CollectionSection,
  type HighlightTagKey,
  type PriceRangeKey,
} from './components/CollectionSection';
import { CustomBlocksRenderer } from './components/CustomBlocksRenderer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InfoModal, type InfoModalTopic } from './components/InfoModal';
import { LookbookSection } from './components/LookbookSection';
import { MidnightPoolBanner } from './components/MidnightPoolBanner';
import { MoodBanner } from './components/MoodBanner';
import { ProductModal } from './components/ProductModal';
import { RecentlyViewedStrip } from './components/RecentlyViewedStrip';
import { RunwayStrip } from './components/RunwayStrip';
import { SearchOverlay } from './components/SearchOverlay';
import { SpotlightTheater } from './components/SpotlightTheater';
import { TrustStrip } from './components/TrustStrip';
import { VaultSection } from './components/VaultSection';
import { VelvetCursorGlow } from './components/VelvetCursorGlow';
import { VisualBuilderDrawer } from './components/VisualBuilderDrawer';
import { LOOKBOOK_FEATURE_IDS, PRODUCTS, VAULT_FEATURE_IDS } from './data/products';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SITE_CONFIG,
  type AmbienceMode,
  type BlockPosition,
  type CartItem,
  type CustomBlock,
  type FilterKey,
  type OrderRecord,
  type Product,
  type SectionId,
  type SiteConfig,
  type SortOption,
} from './types';
import {
  deleteAdminProduct,
  loadAdminMeta,
  loadAdminProducts,
  loadSiteConfig,
  resetSiteConfig,
  saveAdminMeta,
  saveAdminProduct,
  saveManyAdminProducts,
  saveSiteConfig,
} from './utils/adminStore';

const STORAGE_KEYS = {
  cart: 'sexhouse_cart_v1',
  wishlist: 'sexhouse_wishlist_v1',
  lastOrder: 'sexhouse_last_order_v1',
  orders: 'sexhouse_orders_v1',
  ageVerified: 'sexhouse_age_verified_v1',
  ambience: 'sexhouse_ambience_v1',
  recentlyViewed: 'sexhouse_recently_viewed_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('All');
  const [tagFilter, setTagFilter] = useState<HighlightTagKey>('all');
  const [priceFilter, setPriceFilter] = useState<PriceRangeKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [gridCols, setGridCols] = useState<3 | 4>(4);
  const [ambience, setAmbience] = useState<AmbienceMode>(() =>
    readStorage<AmbienceMode>(STORAGE_KEYS.ambience, 'crimson')
  );

  // Admin persisted state (IndexedDB)
  const [customProducts, setCustomProducts] = useState<Product[]>([]);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [configHistory, setConfigHistory] = useState<SiteConfig[]>([]);
  const [adminOpen, setAdminOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderTarget, setBuilderTarget] = useState<string>('hero');

  // Shopping & UI state
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readStorage(STORAGE_KEYS.wishlist, []));
  const [recentOrder, setRecentOrder] = useState<OrderRecord | null>(() =>
    readStorage(STORAGE_KEYS.lastOrder, null)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage(STORAGE_KEYS.orders, [])
  );
  const [ageVerified, setAgeVerified] = useState<boolean>(() =>
    readStorage(STORAGE_KEYS.ageVerified, false)
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.recentlyViewed, [])
  );
  const [theaterOpen, setTheaterOpen] = useState(false);
  const [theaterStartId, setTheaterStartId] = useState<string | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagInitialStep, setBagInitialStep] = useState<'bag' | 'checkout'>('bag');
  const [searchOpen, setSearchOpen] = useState(false);
  const [infoTopic, setInfoTopic] = useState<InfoModalTopic>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  // Load IndexedDB custom products, categories, & site customization on mount
  useEffect(() => {
    void (async () => {
      const [loadedProducts, loadedMeta, loadedConfig] = await Promise.all([
        loadAdminProducts(),
        loadAdminMeta(),
        loadSiteConfig(),
      ]);
      setCustomProducts(loadedProducts);
      setCustomCategories(loadedMeta.customCategories);
      setHiddenIds(loadedMeta.hiddenIds);
      setSiteConfig(loadedConfig);
    })();
  }, []);

  useEffect(() => {
    document.body.style.overflow = !ageVerified || adminOpen || theaterOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [ageVerified, adminOpen, theaterOpen]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ambience, JSON.stringify(ambience));
    } catch {
      // ignore
    }
  }, [ambience]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    if (!recentOrder) return;
    try {
      localStorage.setItem(STORAGE_KEYS.lastOrder, JSON.stringify(recentOrder));
    } catch {
      // ignore
    }
  }, [recentOrder]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.recentlyViewed,
        JSON.stringify(recentlyViewedIds)
      );
    } catch {
      // ignore
    }
  }, [recentlyViewedIds]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  // Unified catalog (Admin custom uploads appear FIRST on storefront)
  const allProducts = useMemo(
    () => [...customProducts, ...PRODUCTS],
    [customProducts]
  );

  const liveProducts = useMemo(
    () => allProducts.filter((p) => !hiddenIds.includes(p.id)),
    [allProducts, hiddenIds]
  );

  const allCategories = useMemo(
    () => [...DEFAULT_CATEGORIES, ...customCategories],
    [customCategories]
  );

  const categoryCounts = useMemo<Record<FilterKey, number>>(() => {
    const counts: Record<FilterKey, number> = {
      All: liveProducts.length,
      Saved: wishlist.filter((id) => liveProducts.some((p) => p.id === id)).length,
    };
    for (const cat of allCategories) {
      counts[cat] = liveProducts.filter((p) => p.category === cat).length;
    }
    return counts;
  }, [liveProducts, allCategories, wishlist]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = liveProducts.filter((product) => {
      const matchesFilter =
        activeFilter === 'All'
          ? true
          : activeFilter === 'Saved'
            ? wishlist.includes(product.id)
            : product.category === activeFilter;

      if (!matchesFilter) return false;

      if (tagFilter === 'film') {
        if (product.mediaType !== 'video') return false;
      } else if (tagFilter !== 'all') {
        if (product.tag !== tagFilter) return false;
      }

      if (priceFilter === 'under-100' && product.price >= 100) return false;
      if (priceFilter === '100-180' && (product.price < 100 || product.price > 180)) return false;
      if (priceFilter === 'over-180' && product.price <= 180) return false;

      if (!q) return true;

      return (
        product.name.toLowerCase().includes(q) ||
        product.color.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.fabric.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        sorted.sort(
          (a, b) =>
            Number(Boolean(b.isCustom)) - Number(Boolean(a.isCustom)) ||
            Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) ||
            a.featuredOrder - b.featuredOrder
        );
        break;
      default:
        sorted.sort((a, b) => a.featuredOrder - b.featuredOrder);
    }
    return sorted;
  }, [liveProducts, activeFilter, tagFilter, priceFilter, searchQuery, sortBy, wishlist]);

  const vaultProducts = useMemo(() => {
    const customVault = liveProducts.filter((p) => p.isCustom && p.inVault);
    const coreVault = VAULT_FEATURE_IDS.map((id) =>
      liveProducts.find((p) => p.id === id)
    ).filter((p): p is Product => Boolean(p));
    return [...customVault, ...coreVault].slice(0, 7);
  }, [liveProducts]);

  const lookbookProducts = useMemo(
    () =>
      LOOKBOOK_FEATURE_IDS.map((id) =>
        liveProducts.find((p) => p.id === id)
      ).filter((p): p is Product => Boolean(p)),
    [liveProducts]
  );

  const moodLeft = useMemo(
    () => liveProducts.find((p) => p.id === 'noir-scallop-lace-robe') ?? liveProducts[0] ?? PRODUCTS[0],
    [liveProducts]
  );
  const moodRight = useMemo(
    () => liveProducts.find((p) => p.id === 'noir-lace-sea-rocks') ?? liveProducts[1] ?? PRODUCTS[1],
    [liveProducts]
  );

  const poolLeft = useMemo(
    () => liveProducts.find((p) => p.id === 'midnight-pool-noir-cutout') ?? liveProducts[0] ?? PRODUCTS[0],
    [liveProducts]
  );
  const poolRight = useMemo(
    () => liveProducts.find((p) => p.id === 'twilight-infinity-gold') ?? liveProducts[1] ?? PRODUCTS[1],
    [liveProducts]
  );

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    return liveProducts
      .filter((p) => p.category === selectedProduct.category && p.id !== selectedProduct.id)
      .slice(0, 4);
  }, [liveProducts, selectedProduct]);

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => liveProducts.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 6),
    [recentlyViewedIds, liveProducts]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const scrollToSection = (id: string) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectNav = (filter: FilterKey, targetId = 'collection') => {
    if (targetId === 'collection') setActiveFilter(filter);
    scrollToSection(targetId);
  };

  const handleInspectProduct = (product: Product | null) => {
    setSelectedProduct(product);
    if (product) {
      setRecentlyViewedIds((prev) =>
        [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8)
      );
    }
  };

  const handleAddToBag = (product: Product, size: string) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id && i.size === size);
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { productId: product.id, size, quantity: 1 }];
    });
    showToast(`Added ${product.name} (${size}) to bag`);
  };

  const handleBuyNow = (product: Product, size: string) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id && i.size === size);
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { productId: product.id, size, quantity: 1 }];
    });
    setSelectedProduct(null);
    setBagInitialStep('checkout');
    setBagOpen(true);
  };

  const handleUpdateQty = (productId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, size: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size))
    );
  };

  const handleToggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? 'Removed from saved edit' : 'Saved to your edit');
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const handleCompleteOrder = (order: OrderRecord) => {
    setRecentOrder(order);
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    showToast(`Order #${order.orderNumber} confirmed`);
  };

  const handleOpenProductById = (id: string) => {
    const found = liveProducts.find((p) => p.id === id);
    if (found) handleInspectProduct(found);
  };

  const handleOpenTheater = (productId?: string) => {
    setTheaterStartId(productId ?? null);
    setTheaterOpen(true);
  };

  const handleStepProduct = (dir: -1 | 1) => {
    if (!selectedProduct || liveProducts.length <= 1) return;
    const idx = liveProducts.findIndex((p) => p.id === selectedProduct.id);
    if (idx < 0) return;
    const nextIdx = (idx + dir + liveProducts.length) % liveProducts.length;
    handleInspectProduct(liveProducts[nextIdx]);
  };

  const handleConfirmAge = () => {
    setAgeVerified(true);
    try {
      localStorage.setItem(STORAGE_KEYS.ageVerified, JSON.stringify(true));
    } catch {
      // ignore
    }
  };

  const handleResetAgeGate = () => {
    setAgeVerified(false);
    try {
      localStorage.removeItem(STORAGE_KEYS.ageVerified);
    } catch {
      // ignore
    }
  };

  const handleToggleAmbience = () => {
    setAmbience((prev) => {
      const next = prev === 'obsidian' ? 'crimson' : 'obsidian';
      showToast(next === 'crimson' ? 'Crimson Chamber lighting enabled' : 'Obsidian Noir lighting enabled');
      return next;
    });
  };

  // --- Admin Studio Handlers ---
  const handleAddProducts = async (items: Product[]) => {
    await saveManyAdminProducts(items);
    setCustomProducts((prev) => [...items, ...prev]);
    showToast(`Published ${items.length} new piece${items.length > 1 ? 's' : ''} live`);
  };

  const handleUpdateCustomProduct = async (product: Product) => {
    await saveAdminProduct(product);
    setCustomProducts((prev) =>
      prev.map((p) => (p.id === product.id ? product : p))
    );
  };

  const handleDeleteCustomProduct = async (id: string) => {
    const target = customProducts.find((p) => p.id === id);
    if (target) {
      if (target.videoBlobId && target.videoUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(target.videoUrl);
      }
      await deleteAdminProduct(target);
    } else {
      await deleteAdminProduct(id);
    }
    setCustomProducts((prev) => prev.filter((p) => p.id !== id));
    setHiddenIds((prev) => {
      const next = prev.filter((x) => x !== id);
      void saveAdminMeta({ customCategories, hiddenIds: next });
      return next;
    });
  };

  const handleToggleHiddenProduct = async (id: string) => {
    const nextHidden = hiddenIds.includes(id)
      ? hiddenIds.filter((x) => x !== id)
      : [...hiddenIds, id];
    setHiddenIds(nextHidden);
    await saveAdminMeta({ customCategories, hiddenIds: nextHidden });
  };

  const handleAddCategory = async (name: string) => {
    const nextCats = [...customCategories, name];
    setCustomCategories(nextCats);
    await saveAdminMeta({ customCategories: nextCats, hiddenIds });
  };

  const handleDeleteCategory = async (name: string) => {
    const nextCats = customCategories.filter((c) => c !== name);
    setCustomCategories(nextCats);
    if (activeFilter === name) setActiveFilter('All');
    await saveAdminMeta({ customCategories: nextCats, hiddenIds });
  };

  const handleImportBackup = async (data: {
    customProducts: Product[];
    customCategories: string[];
    hiddenIds: string[];
  }) => {
    await saveManyAdminProducts(data.customProducts);
    const mergedCats = Array.from(
      new Set([...customCategories, ...data.customCategories])
    );
    const mergedHidden = Array.from(new Set([...data.hiddenIds]));
    setCustomProducts((prev) => {
      const map = new Map<string, Product>();
      prev.forEach((p) => map.set(p.id, p));
      data.customProducts.forEach((p) => map.set(p.id, p));
      return Array.from(map.values()).sort((a, b) => a.featuredOrder - b.featuredOrder);
    });
    setCustomCategories(mergedCats);
    setHiddenIds(mergedHidden);
    await saveAdminMeta({ customCategories: mergedCats, hiddenIds: mergedHidden });
  };

  const handleUpdateSiteConfig = async (next: SiteConfig) => {
    setConfigHistory((prev) => [...prev.slice(-14), siteConfig]);
    setSiteConfig(next);
    await saveSiteConfig(next);
  };

  const handleUndoSiteConfig = () => {
    setConfigHistory((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setSiteConfig(previous);
      void saveSiteConfig(previous);
      showToast('Undid last change');
      return prev.slice(0, -1);
    });
  };

  const handleOpenVisualBuilder = (target = 'hero') => {
    setAdminOpen(false);
    setBuilderTarget(target);
    setBuilderOpen(true);
    const anchorMap: Record<string, string> = {
      brand: 'top',
      hero: 'top',
      vault: 'vault',
      collection: 'collection',
      pool: 'after-dark',
      mood: 'mood',
      lookbook: 'lookbook',
    };
    const anchor = anchorMap[target];
    if (anchor) window.setTimeout(() => scrollToSection(anchor), 120);
  };

  const handleBlockAction = (
    action: NonNullable<CustomBlock['buttonAction']>,
    url?: string
  ) => {
    if (action === 'scroll-vault') scrollToSection('vault');
    else if (action === 'scroll-collection') scrollToSection('collection');
    else if (action === 'open-reel') handleOpenTheater();
    else if (action === 'url' && url) {
      try {
        const parsed = new URL(url, window.location.origin);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          window.location.href = parsed.href;
        }
      } catch {
        // ignore invalid url
      }
    }
  };

  const handleViewSectionFromAdmin = (sectionId?: string) => {
    setAdminOpen(false);
    showToast('Changes saved live on your website');
    if (sectionId) {
      window.setTimeout(() => scrollToSection(sectionId), 120);
    }
  };

  const handleResetSiteConfig = async () => {
    const slots = [
      siteConfig.heroMedia,
      siteConfig.poolSlot1,
      siteConfig.poolSlot2,
      siteConfig.moodLeftSlot,
      siteConfig.moodRightSlot,
      siteConfig.ageGateBg,
    ];
    for (const slot of slots) {
      if (slot.videoUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(slot.videoUrl);
      }
    }
    await resetSiteConfig();
    setSiteConfig(DEFAULT_SITE_CONFIG);
    setConfigHistory([]);
    showToast('Restored default site layout and media');
  };

  const wrapEditable = (target: string, label: string, node: React.ReactNode) => {
    if (!builderOpen) return node;
    const isActive = builderTarget === target;
    return (
      <div
        className={`builder-region ${isActive ? 'builder-region-active' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          setBuilderTarget(target);
        }}
      >
        <button
          type="button"
          className="builder-badge"
          onClick={(e) => {
            e.stopPropagation();
            setBuilderTarget(target);
          }}
        >
          <Pencil className="w-3 h-3" />
          Edit {label}
        </button>
        {node}
      </div>
    );
  };

  const renderBlocksAt = (pos: BlockPosition) => (
    <CustomBlocksRenderer
      blocks={siteConfig.customBlocks}
      position={pos}
      builderMode={builderOpen}
      activeTarget={builderTarget}
      onSelectBlock={(blockId) => setBuilderTarget(`block:${blockId}`)}
      onAction={handleBlockAction}
    />
  );

  const sectionAfterPosition: Record<SectionId, BlockPosition> = {
    vault: 'after-vault',
    collection: 'after-collection',
    midnightPool: 'after-pool',
    moodBanner: 'after-mood',
    lookbook: 'after-lookbook',
    runwayStrip: 'before-footer',
  };

  const renderOrderedSection = (id: SectionId) => {
    const visible = siteConfig.sections[id];
    const renderContent = () => {
      switch (id) {
        case 'vault':
          return (
            visible &&
            wrapEditable(
              'vault',
              'Private Vault',
              <VaultSection
                vaultProducts={vaultProducts}
                siteConfig={siteConfig}
                onOpenDetail={handleInspectProduct}
                onExploreAll={(filter) => handleSelectNav(filter, 'collection')}
              />
            )
          );
        case 'collection':
          return (
            visible &&
            wrapEditable(
              'collection',
              'Catalog',
              <CollectionSection
                products={filteredProducts}
                allCount={liveProducts.length}
                categories={allCategories}
                categoryCounts={categoryCounts}
                activeFilter={activeFilter}
                tagFilter={tagFilter}
                priceFilter={priceFilter}
                searchQuery={searchQuery}
                sortBy={sortBy}
                gridCols={gridCols}
                wishlistIds={wishlist}
                siteConfig={siteConfig}
                onFilterChange={setActiveFilter}
                onTagFilterChange={setTagFilter}
                onPriceFilterChange={setPriceFilter}
                onSearchChange={setSearchQuery}
                onSortChange={setSortBy}
                onGridColsChange={setGridCols}
                onToggleWishlist={handleToggleWishlist}
                onQuickAdd={handleAddToBag}
                onOpenDetail={handleInspectProduct}
              />
            )
          );
        case 'midnightPool':
          return (
            visible &&
            wrapEditable(
              'pool',
              'Midnight Pool',
              <MidnightPoolBanner
                leftFilm={poolLeft}
                rightFilm={poolRight}
                siteConfig={siteConfig}
                onOpenProduct={handleInspectProduct}
                onOpenTheater={handleOpenTheater}
              />
            )
          );
        case 'moodBanner':
          return (
            visible &&
            wrapEditable(
              'mood',
              'Closed Doors',
              <MoodBanner
                leftProduct={moodLeft}
                rightProduct={moodRight}
                siteConfig={siteConfig}
                onShopIntimates={(filter) => handleSelectNav(filter, 'collection')}
                onOpenProduct={handleInspectProduct}
              />
            )
          );
        case 'lookbook':
          return (
            visible &&
            wrapEditable(
              'lookbook',
              'Lookbook',
              <LookbookSection
                featuredProducts={lookbookProducts}
                siteConfig={siteConfig}
                onOpenDetail={handleInspectProduct}
              />
            )
          );
        case 'runwayStrip':
          return (
            visible &&
            wrapEditable(
              'sections',
              'Runway Strip',
              <RunwayStrip
                products={liveProducts}
                onOpenTheater={handleOpenTheater}
              />
            )
          );
      }
    };

    return (
      <div key={id}>
        {renderContent()}
        {renderBlocksAt(sectionAfterPosition[id])}
      </div>
    );
  };

  const themeVars = {
    '--site-display-font': `"${siteConfig.theme.displayFont}", Georgia, serif`,
    '--site-body-font': `"${siteConfig.theme.bodyFont}", ui-sans-serif, system-ui, sans-serif`,
    '--site-text': siteConfig.theme.textColor,
    '--site-heading-scale': String(siteConfig.theme.headingScale),
    '--color-house-crimson': siteConfig.theme.accentColor,
    '--color-house-gold': siteConfig.theme.goldColor,
    backgroundColor: siteConfig.theme.bgColor,
    color: siteConfig.theme.textColor,
  } as React.CSSProperties;

  return (
    <div
      style={themeVars}
      className={`min-h-screen flex flex-col theme-applied transition-colors duration-500 ${
        ambience === 'crimson' ? 'ambience-crimson' : ''
      } ${builderOpen ? 'builder-mode pt-12 sm:pr-[390px]' : ''}`}
    >
      <VelvetCursorGlow />
      {wrapEditable(
        'brand',
        'Header, Logo & Nav',
        <Header
          cartCount={cartCount}
          activeFilter={activeFilter}
          ambience={ambience}
          siteConfig={siteConfig}
          onToggleAmbience={handleToggleAmbience}
          onSelectNav={handleSelectNav}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenBag={() => {
            setBagInitialStep('bag');
            setBagOpen(true);
          }}
          onOpenAdmin={() => setAdminOpen(true)}
          onOpenBuilder={() => handleOpenVisualBuilder('hero')}
        />
      )}

      <main className="flex-1">
        {wrapEditable(
          'hero',
          'Hero & Featured Media',
          <Hero
            totalCount={liveProducts.length}
            siteConfig={siteConfig}
            onShopCategory={(filter) => handleSelectNav(filter, 'collection')}
            onViewLookbook={() => handleSelectNav('All', 'collection')}
            onOpenProductById={handleOpenProductById}
            onOpenTheater={handleOpenTheater}
          />
        )}

        <TrustStrip onOpenInfo={(topic) => setInfoTopic(topic)} />

        {renderBlocksAt('after-hero')}

        {siteConfig.sectionOrder.map((secId) => renderOrderedSection(secId))}

        <RecentlyViewedStrip
          products={recentlyViewedProducts}
          onSelectProduct={handleInspectProduct}
        />
      </main>

      {wrapEditable(
        'footer',
        'Footer',
        <Footer
          categories={allCategories}
          ambience={ambience}
          siteConfig={siteConfig}
          onToggleAmbience={handleToggleAmbience}
          onSelectCategory={(filter) => handleSelectNav(filter, 'collection')}
          onOpenInfo={(topic) => setInfoTopic(topic)}
          onResetAgeGate={handleResetAgeGate}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      )}

      <ProductModal
        product={selectedProduct}
        relatedProducts={relatedProducts}
        isWishlisted={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        contactEmail={siteConfig.contactEmail}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={handleInspectProduct}
        onAddToBag={handleAddToBag}
        onBuyNow={handleBuyNow}
        onToggleWishlist={handleToggleWishlist}
        onOpenSizeGuide={() => setInfoTopic('size-guide')}
        onPrevProduct={liveProducts.length > 1 ? () => handleStepProduct(-1) : undefined}
        onNextProduct={liveProducts.length > 1 ? () => handleStepProduct(1) : undefined}
      />

      <BagDrawer
        open={bagOpen}
        initialStep={bagInitialStep}
        items={cart}
        products={allProducts}
        siteConfig={siteConfig}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onQuickAdd={handleAddToBag}
        onCompleteOrder={handleCompleteOrder}
        recentOrder={recentOrder}
      />

      <SearchOverlay
        open={searchOpen}
        query={searchQuery}
        products={liveProducts}
        onQueryChange={setSearchQuery}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={handleInspectProduct}
      />

      <InfoModal topic={infoTopic} siteConfig={siteConfig} onClose={() => setInfoTopic(null)} />

      <AdminPanel
        open={adminOpen}
        allCategories={allCategories}
        customCategories={customCategories}
        allProducts={allProducts}
        customProducts={customProducts}
        hiddenIds={hiddenIds}
        orders={orders}
        siteConfig={siteConfig}
        onClose={() => setAdminOpen(false)}
        onViewSection={handleViewSectionFromAdmin}
        onOpenVisualBuilder={handleOpenVisualBuilder}
        onAddProducts={handleAddProducts}
        onUpdateCustomProduct={handleUpdateCustomProduct}
        onDeleteCustomProduct={handleDeleteCustomProduct}
        onToggleHiddenProduct={handleToggleHiddenProduct}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        onImportBackup={handleImportBackup}
        onUpdateSiteConfig={handleUpdateSiteConfig}
        onResetSiteConfig={handleResetSiteConfig}
      />

      <VisualBuilderDrawer
        open={builderOpen}
        activeTarget={builderTarget}
        siteConfig={siteConfig}
        allProducts={allProducts}
        canUndo={configHistory.length > 0}
        onSelectTarget={setBuilderTarget}
        onUpdateSiteConfig={handleUpdateSiteConfig}
        onUndo={handleUndoSiteConfig}
        onOpenFullAdmin={() => {
          setBuilderOpen(false);
          setAdminOpen(true);
        }}
        onClose={() => {
          setBuilderOpen(false);
          showToast('Saved live edits — exited Visual Builder');
        }}
        onStatus={showToast}
      />

      <SpotlightTheater
        open={theaterOpen}
        products={liveProducts}
        initialProductId={theaterStartId}
        wishlistIds={wishlist}
        onClose={() => setTheaterOpen(false)}
        onToggleWishlist={handleToggleWishlist}
        onInspectProduct={setSelectedProduct}
      />

      {!ageVerified && <AgeGate siteConfig={siteConfig} onConfirm={handleConfirmAge} />}

      {/* Floating Quick-Bag button when shopper has items ready to check out */}
      {ageVerified &&
        cartCount > 0 &&
        !bagOpen &&
        !adminOpen &&
        !builderOpen &&
        !theaterOpen &&
        !selectedProduct && (
          <button
            type="button"
            onClick={() => {
              setBagInitialStep('bag');
              setBagOpen(true);
            }}
            aria-label={`Open shopping bag with ${cartCount} items`}
            className="crimson-glow-btn fixed bottom-5 right-5 z-[60] h-12 px-5 bg-[#A8162C] hover:bg-[#D6203C] border border-[#D4B276]/65 text-[#F5EFE8] text-[12px] font-medium tracking-[0.1em] uppercase inline-flex items-center gap-2.5 shadow-2xl cursor-pointer transition-colors"
          >
            <ShoppingBag className="w-4 h-4 text-[#D4B276]" />
            <span className="tabular-nums">Checkout ({cartCount})</span>
          </button>
        )}

      {/* Quiet toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] px-5 py-3 bg-[#180C10] border border-[#C9A96E]/60 text-[#F5EFE8] text-[13px] tracking-[0.03em] shadow-2xl whitespace-nowrap animate-fade-slide-up"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
