import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Blocks,
  Download,
  Film,
  FolderPlus,
  ImagePlus,
  LayoutGrid,
  Link2,
  MousePointerClick,
  Package,
  Pencil,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  Upload,
  X,
  Check,
  Copy,
  Eye,
  EyeOff,
  Mail,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ElementsTab } from './ElementsTab';
import { SiteCustomizerTab } from './SiteCustomizerTab';
import {
  MAX_VIDEO_BYTES,
  captureVideoPoster,
  fileToOptimizedDataUrl,
  formatBytes,
  getStorageEstimate,
  isVideoFile,
  isVideoUrl,
  saveMediaBlob,
  titleFromFilename,
} from '../utils/adminStore';
import type { OrderRecord, Product, SiteConfig } from '../types';

type AdminTab = 'customize' | 'elements' | 'upload' | 'catalog' | 'collections' | 'orders' | 'backup';

interface AdminPanelProps {
  open: boolean;
  siteConfig: SiteConfig;
  allCategories: string[];
  customCategories: string[];
  allProducts: Product[];
  customProducts: Product[];
  hiddenIds: string[];
  orders: OrderRecord[];
  onClose: () => void;
  onViewSection?: (sectionId?: string) => void;
  onOpenVisualBuilder?: (target?: string) => void;
  onUpdateSiteConfig: (next: SiteConfig) => Promise<void>;
  onResetSiteConfig: () => Promise<void>;
  onAddProducts: (items: Product[]) => Promise<void>;
  onUpdateCustomProduct: (product: Product) => Promise<void>;
  onDeleteCustomProduct: (id: string) => Promise<void>;
  onToggleHiddenProduct: (id: string) => Promise<void>;
  onAddCategory: (name: string) => Promise<void>;
  onDeleteCategory: (name: string) => Promise<void>;
  onImportBackup: (data: {
    customProducts: Product[];
    customCategories: string[];
    hiddenIds: string[];
  }) => Promise<void>;
}

const SIZE_PRESETS: Record<string, string[]> = {
  swim: ['XS', 'S', 'M', 'L', 'XL'],
  bra: ['32B', '34B', '34C', '36C', '36D', '38D'],
  onesize: ['One Size'],
};

const COLOR_SWATCHES = [
  { name: 'Blood Velvet', hex: '#7A0E1B' },
  { name: 'Obsidian Noir', hex: '#121113' },
  { name: 'Molten Gold', hex: '#C9A96E' },
  { name: 'Scarlet Satin', hex: '#B51524' },
  { name: 'Liquid Silver', hex: '#B6BBC0' },
  { name: 'Deep Plum', hex: '#4E1F3A' },
  { name: 'Pearl Ivory', hex: '#EDE7DC' },
];

export function AdminPanel({
  open,
  siteConfig,
  allCategories,
  customCategories,
  allProducts,
  customProducts,
  hiddenIds,
  orders,
  onClose,
  onViewSection,
  onOpenVisualBuilder,
  onUpdateSiteConfig,
  onResetSiteConfig,
  onAddProducts,
  onUpdateCustomProduct,
  onDeleteCustomProduct,
  onToggleHiddenProduct,
  onAddCategory,
  onDeleteCategory,
  onImportBackup,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('customize');
  const [dragActive, setDragActive] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Pending upload form state (supports both images & videos up to 1 GB)
  const [pendingPreviews, setPendingPreviews] = useState<
    {
      id: string;
      mediaType: 'image' | 'video';
      dataUrl: string; // image dataUrl OR video poster dataUrl
      videoPreviewUrl?: string; // ephemeral objectURL or direct https video URL
      videoFile?: File; // raw File blob persisted directly to IndexedDB
      videoSizeBytes?: number;
      videoMimeType?: string;
      name: string;
      price: number;
    }[]
  >([]);
  const [storageInfo, setStorageInfo] = useState<{ usage: number; quota: number } | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [category, setCategory] = useState<string>(allCategories[0] ?? 'Dark Fantasy & Couture');
  const [colorName, setColorName] = useState('Blood Velvet');
  const [colorHex, setColorHex] = useState('#7A0E1B');
  const [sizePreset, setSizePreset] = useState<'swim' | 'bra' | 'onesize'>('swim');
  const [tag, setTag] = useState<Product['tag'] | ''>('18+ Vault');
  const [fabric, setFabric] = useState('80% Italian Satin Jersey, 20% Elastane');
  const [fit, setFit] = useState('Sculpted 18+ contour · Adjustable tie fit');
  const [description, setDescription] = useState(
    'Limited-edition after-hours silhouette curated exclusively for the BIKINI HOUSE private vault.'
  );
  const [inVault, setInVault] = useState(true);
  const [basePrice, setBasePrice] = useState(198);

  // Catalog management state
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCatFilter, setCatalogCatFilter] = useState<string>('All');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [subscribers, setSubscribers] = useState<string[]>([]);
  const [inquiries, setInquiries] = useState<
    { id: string; name: string; email: string; message: string; createdAt: string }[]
  >([]);

  useEffect(() => {
    if (!open) return;
    try {
      const savedSubs = JSON.parse(localStorage.getItem('sexhouse_subscribers_v1') || '[]');
      if (Array.isArray(savedSubs)) setSubscribers(savedSubs);
      const savedInq = JSON.parse(localStorage.getItem('sexhouse_inquiries_v1') || '[]');
      if (Array.isArray(savedInq)) setInquiries(savedInq);
    } catch {
      // ignore storage errors
    }
  }, [open, tab]);

  // Collections state
  const [newCollectionName, setNewCollectionName] = useState('');
  const [collectionError, setCollectionError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!allCategories.includes(category) && allCategories.length > 0) {
      setCategory(allCategories[0]);
    }
  }, [allCategories, category]);

  useEffect(() => {
    if (!open) return;
    void getStorageEstimate().then((est) => {
      if (est) setStorageInfo(est);
    });
  }, [open, customProducts.length]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return allProducts.filter((p) => {
      const catMatch = catalogCatFilter === 'All' || p.category === catalogCatFilter;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    });
  }, [allProducts, catalogSearch, catalogCatFilter]);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  if (!open) return null;

  const flashStatus = (msg: string) => {
    setUploadStatus(msg);
    window.setTimeout(() => setUploadStatus(null), 3200);
  };

  const ingestFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsProcessing(true);
    try {
      const files = Array.from(fileList);
      const validFiles = files.filter((f) => f.type.startsWith('image/') || isVideoFile(f));
      if (validFiles.length === 0) {
        flashStatus('Choose valid image or video files (JPG, PNG, WEBP, GIF, MP4, WEBM, MOV, MKV).');
        return;
      }

      const next: {
        id: string;
        mediaType: 'image' | 'video';
        dataUrl: string;
        videoPreviewUrl?: string;
        videoFile?: File;
        videoSizeBytes?: number;
        videoMimeType?: string;
        name: string;
        price: number;
      }[] = [];

      let skippedOversize = 0;

      for (const file of validFiles) {
        if (isVideoFile(file)) {
          if (file.size > MAX_VIDEO_BYTES) {
            skippedOversize += 1;
            continue;
          }
          const poster = await captureVideoPoster(file);
          const previewUrl = URL.createObjectURL(file);
          next.push({
            id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            mediaType: 'video',
            dataUrl: poster,
            videoPreviewUrl: previewUrl,
            videoFile: file,
            videoSizeBytes: file.size,
            videoMimeType: file.type || 'video/mp4',
            name: titleFromFilename(file.name),
            price: basePrice,
          });
        } else {
          const dataUrl = await fileToOptimizedDataUrl(file);
          next.push({
            id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            mediaType: 'image',
            dataUrl,
            name: titleFromFilename(file.name),
            price: basePrice,
          });
        }
      }

      if (next.length > 0) {
        setPendingPreviews((prev) => [...prev, ...next]);
        const videoCount = next.filter((n) => n.mediaType === 'video').length;
        const imgCount = next.length - videoCount;
        const parts: string[] = [];
        if (imgCount > 0) parts.push(`${imgCount} photo${imgCount > 1 ? 's' : ''}`);
        if (videoCount > 0) parts.push(`${videoCount} video${videoCount > 1 ? 's' : ''}`);
        const warn = skippedOversize > 0 ? ` (${skippedOversize} skipped — exceeds 1 GB limit)` : '';
        flashStatus(`Prepared ${parts.join(' & ')}${warn}.`);
      } else if (skippedOversize > 0) {
        flashStatus('Video exceeds the 1 GB maximum file size limit.');
      }
    } catch {
      flashStatus('Could not read one or more selected files.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReplacePoster = async (queueId: string, file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const posterUrl = await fileToOptimizedDataUrl(file, 960, 0.85);
    setPendingPreviews((prev) =>
      prev.map((x) => (x.id === queueId ? { ...x, dataUrl: posterUrl } : x))
    );
    flashStatus('Updated custom video cover thumbnail.');
  };

  const handleRemoveQueued = (queueId: string) => {
    setPendingPreviews((prev) => {
      const target = prev.find((x) => x.id === queueId);
      if (target?.videoFile && target.videoPreviewUrl) {
        URL.revokeObjectURL(target.videoPreviewUrl);
      }
      return prev.filter((x) => x.id !== queueId);
    });
  };

  const handleClearQueue = () => {
    pendingPreviews.forEach((x) => {
      if (x.videoFile && x.videoPreviewUrl) {
        URL.revokeObjectURL(x.videoPreviewUrl);
      }
    });
    setPendingPreviews([]);
  };

  const handleAddByUrl = async () => {
    const clean = urlInput.trim();
    if (!clean) return;
    try {
      const parsed = new URL(clean);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        flashStatus('Please enter a valid http/https image or video URL.');
        return;
      }
    } catch {
      flashStatus('Invalid URL format.');
      return;
    }

    const treatAsVideo = isVideoUrl(clean);
    if (treatAsVideo) {
      setIsProcessing(true);
      const poster = await captureVideoPoster(clean);
      setIsProcessing(false);
      setPendingPreviews((prev) => [
        ...prev,
        {
          id: `vurl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          mediaType: 'video',
          dataUrl: poster,
          videoPreviewUrl: clean,
          name: 'Custom Vault Film',
          price: basePrice,
        },
      ]);
      setUrlInput('');
      flashStatus('Added video URL to upload queue.');
      return;
    }

    setPendingPreviews((prev) => [
      ...prev,
      {
        id: `url-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mediaType: 'image',
        dataUrl: clean,
        name: 'Custom Vault Silhouette',
        price: basePrice,
      },
    ]);
    setUrlInput('');
    flashStatus('Added image URL to upload queue.');
  };

  const handlePublishUploads = async () => {
    if (pendingPreviews.length === 0) {
      flashStatus('Select or drop at least one photo or video first.');
      return;
    }
    setIsProcessing(true);
    try {
      const stamp = Date.now();
      const newItems: Product[] = [];

      for (let idx = 0; idx < pendingPreviews.length; idx++) {
        const item = pendingPreviews[idx];
        const productId = `custom-${stamp}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
        let videoBlobId: string | undefined;
        let resolvedVideoUrl: string | undefined;

        if (item.mediaType === 'video') {
          if (item.videoFile) {
            flashStatus(
              `Saving video ${idx + 1}/${pendingPreviews.length} (${formatBytes(item.videoFile.size)})...`
            );
            videoBlobId = `blob-${productId}`;
            await saveMediaBlob(videoBlobId, item.videoFile);
            resolvedVideoUrl = item.videoPreviewUrl || URL.createObjectURL(item.videoFile);
          } else if (item.videoPreviewUrl) {
            resolvedVideoUrl = item.videoPreviewUrl;
          }
        }

        newItems.push({
          id: productId,
          sku: `BH-VIP-${String(customProducts.length + idx + 1).padStart(3, '0')}`,
          name:
            item.name.trim() ||
            `${item.mediaType === 'video' ? 'Vault Film' : 'Vault Piece'} #${customProducts.length + idx + 1}`,
          category,
          price: Math.max(1, Number(item.price) || basePrice),
          color: colorName.trim() || 'Obsidian Noir',
          colorHex,
          image: item.dataUrl,
          description: description.trim() || 'Exclusive piece added via BIKINI HOUSE Admin Studio.',
          fabric:
            item.mediaType === 'video'
              ? '18+ Exclusive Motion Film · HD Playback'
              : fabric.trim() || 'Custom Couture Blend',
          fit: fit.trim() || 'True to size',
          care:
            item.mediaType === 'video'
              ? 'Stored privately in your local browser vault.'
              : 'Hand wash cold separately. Dry flat in shade.',
          sizes: SIZE_PRESETS[sizePreset],
          tag: tag || undefined,
          featuredOrder: 0.1 + idx * 0.001 - customProducts.length * 0.01,
          isNew: true,
          isCustom: true,
          inVault,
          mediaType: item.mediaType,
          videoUrl: resolvedVideoUrl,
          videoBlobId,
          videoSizeBytes: item.videoSizeBytes,
          videoMimeType: item.videoMimeType,
        });
      }

      await onAddProducts(newItems);
      setPendingPreviews([]);
      const est = await getStorageEstimate();
      if (est) setStorageInfo(est);
      flashStatus(`Published ${newItems.length} item${newItems.length > 1 ? 's' : ''} live to "${category}".`);
    } catch (err) {
      const msg =
        err instanceof Error && /quota/i.test(err.message)
          ? 'Browser storage is full for a video this large. Try a smaller file or free up disk space.'
          : 'Failed to save upload in browser storage.';
      flashStatus(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newCollectionName.trim();
    if (!cleaned) {
      setCollectionError('Enter a collection name.');
      return;
    }
    if (allCategories.some((c) => c.toLowerCase() === cleaned.toLowerCase())) {
      setCollectionError('That collection already exists.');
      return;
    }
    setCollectionError('');
    await onAddCategory(cleaned);
    setCategory(cleaned);
    setNewCollectionName('');
    flashStatus(`Created collection "${cleaned}" — now live on storefront.`);
  };

  const handleExportJson = () => {
    // Exclude ephemeral blob: URLs from JSON export (raw local videos stay in IndexedDB)
    const exportableProducts = customProducts.map((p) =>
      p.videoBlobId ? { ...p, videoUrl: undefined } : p
    );
    const localVideoCount = customProducts.filter((p) => Boolean(p.videoBlobId)).length;
    const payload = {
      exportedAt: new Date().toISOString(),
      brand: 'BIKINI HOUSE 18+ Studio',
      customCategories,
      hiddenIds,
      customProducts: exportableProducts,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bikini-house-catalog-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashStatus(
      localVideoCount > 0
        ? `Backup exported (${localVideoCount} local video file${localVideoCount > 1 ? 's' : ''} remain in IndexedDB).`
        : 'Exported catalog backup JSON.'
    );
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed.customProducts)) {
        flashStatus('Invalid backup file format.');
        return;
      }
      await onImportBackup({
        customProducts: parsed.customProducts,
        customCategories: Array.isArray(parsed.customCategories) ? parsed.customCategories : [],
        hiddenIds: Array.isArray(parsed.hiddenIds) ? parsed.hiddenIds : [],
      });
      flashStatus(`Imported ${parsed.customProducts.length} custom pieces.`);
    } catch {
      flashStatus('Could not parse backup JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    await onUpdateCustomProduct(editingProduct);
    setEditingProduct(null);
    flashStatus(`Updated "${editingProduct.name}".`);
  };

  const tabs: { key: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: 'customize', label: 'Customize Site', icon: <LayoutGrid className="w-4 h-4" /> },
    {
      key: 'elements',
      label: 'Elements & Theme',
      icon: <Blocks className="w-4 h-4" />,
      count: siteConfig.customBlocks.length,
    },
    { key: 'upload', label: 'Add Files', icon: <Upload className="w-4 h-4" /> },
    {
      key: 'catalog',
      label: 'Manage Catalog',
      icon: <Package className="w-4 h-4" />,
      count: allProducts.length,
    },
    {
      key: 'collections',
      label: 'Collections',
      icon: <FolderPlus className="w-4 h-4" />,
      count: allCategories.length,
    },
    {
      key: 'orders',
      label: 'Orders & Inbox',
      icon: <ShoppingBag className="w-4 h-4" />,
      count: orders.length + inquiries.length,
    },
    { key: 'backup', label: 'Backup', icon: <Download className="w-4 h-4" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#050304]/95 backdrop-blur-md flex flex-col text-[#F5EFE8]"
      role="dialog"
      aria-modal="true"
      aria-label="BIKINI HOUSE Admin Studio"
    >
      {/* Top Studio Bar */}
      <header className="h-16 px-4 sm:px-6 lg:px-10 border-b border-[#9E1B28]/35 bg-[#090507] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <BrandLogo size="sm" showWordmark showTag />
          <span className="hidden sm:inline-block h-6 w-px bg-white/15" aria-hidden="true" />
          <span className="hidden sm:inline-block text-[12px] tracking-[0.14em] uppercase text-[#C9A96E] truncate">
            Admin Studio · Live Editor
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {uploadStatus && (
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#9E1B28]/25 border border-[#C9A96E]/45 text-[12px] text-[#F5EFE8]">
              <Check className="w-3.5 h-3.5 text-[#C9A96E]" />
              {uploadStatus}
            </span>
          )}
          {onOpenVisualBuilder && (
            <button
              type="button"
              onClick={() => onOpenVisualBuilder('hero')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#D4B276] hover:bg-[#E7C992] text-[#050304] text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer min-h-[38px]"
            >
              <MousePointerClick className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Live Visual Builder</span>
              <span className="sm:hidden">Live Edit</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-[#9E1B28] border border-white/15 text-[12px] font-medium tracking-[0.08em] uppercase transition-colors cursor-pointer min-h-[38px]"
          >
            <span>Exit Studio</span>
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Stats Strip */}
      <div className="px-4 sm:px-6 lg:px-10 py-3 border-b border-white/10 bg-[#0D080A] grid grid-cols-2 md:grid-cols-4 gap-3 shrink-0">
        <div className="flex items-baseline justify-between px-3 py-2 bg-[#140D10] border border-white/8">
          <span className="text-[11px] uppercase tracking-[0.1em] text-[#A69C93]">Live Pieces</span>
          <span className="font-mono text-[16px] text-[#F5EFE8] tabular-nums">
            {allProducts.length - hiddenIds.length}
          </span>
        </div>
        <div className="flex items-baseline justify-between px-3 py-2 bg-[#140D10] border border-white/8">
          <span className="text-[11px] uppercase tracking-[0.1em] text-[#A69C93]">Your Uploads</span>
          <span className="font-mono text-[16px] text-[#E05260] tabular-nums">
            {customProducts.length}
          </span>
        </div>
        <div className="flex items-baseline justify-between px-3 py-2 bg-[#140D10] border border-white/8">
          <span className="text-[11px] uppercase tracking-[0.1em] text-[#A69C93]">Collections</span>
          <span className="font-mono text-[16px] text-[#C9A96E] tabular-nums">
            {allCategories.length}
          </span>
        </div>
        <div className="flex items-baseline justify-between px-3 py-2 bg-[#140D10] border border-white/8">
          <span className="text-[11px] uppercase tracking-[0.1em] text-[#A69C93]">Order Total</span>
          <span className="font-mono text-[16px] text-[#F5EFE8] tabular-nums">
            ${totalRevenue}
          </span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <nav className="px-4 sm:px-6 lg:px-10 border-b border-white/10 bg-[#090507] flex items-center gap-1 overflow-x-auto shrink-0">
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-2 px-4 py-3.5 text-[12px] font-medium tracking-[0.08em] uppercase whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-[#C9A96E] text-[#F5EFE8] bg-white/[0.03]'
                  : 'border-transparent text-[#A69C93] hover:text-[#F5EFE8]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="font-mono text-[11px] text-[#C9A96E] tabular-nums">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
        <div className="max-w-[1320px] mx-auto">
          {uploadStatus && (
            <div className="md:hidden mb-4 px-3.5 py-2.5 bg-[#9E1B28]/25 border border-[#C9A96E]/45 text-[13px] text-[#F5EFE8] flex items-center gap-2">
              <Check className="w-4 h-4 text-[#C9A96E] shrink-0" />
              <span>{uploadStatus}</span>
            </div>
          )}

          {/* TAB 0: FULL SITE & HERO CUSTOMIZER */}
          {tab === 'customize' && (
            <SiteCustomizerTab
              siteConfig={siteConfig}
              allProducts={allProducts}
              onUpdateSiteConfig={onUpdateSiteConfig}
              onResetSiteConfig={onResetSiteConfig}
              onViewLive={(sectionId) => {
                if (onViewSection) onViewSection(sectionId);
                else onClose();
              }}
              onStatus={flashStatus}
            />
          )}

          {/* TAB 0B: ELEMENTS, BLOCKS, ORDER & THEME */}
          {tab === 'elements' && (
            <ElementsTab
              siteConfig={siteConfig}
              allProducts={allProducts}
              onUpdateSiteConfig={onUpdateSiteConfig}
              onOpenVisualBuilder={(target) => {
                if (onOpenVisualBuilder) onOpenVisualBuilder(target);
              }}
              onStatus={flashStatus}
            />
          )}

          {/* TAB 1: UPLOAD ANY IMAGE OR VIDEO FILES */}
          {tab === 'upload' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Dropzone & Queue */}
              <div className="lg:col-span-7 space-y-6">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    void ingestFiles(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed p-8 sm:p-12 text-center cursor-pointer transition-colors ${
                    dragActive
                      ? 'border-[#D4B276] bg-[#A8162C]/25'
                      : 'border-white/20 bg-[#100A0C] hover:border-[#A8162C]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*,.mp4,.webm,.mov,.m4v,.mkv,.ogv"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      void ingestFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                  <div className="flex items-center justify-center gap-3 mb-3">
                    <ImagePlus className="w-9 h-9 text-[#D4B276]" />
                    <span className="text-white/25 text-2xl font-light">/</span>
                    <Film className="w-9 h-9 text-[#FF4260]" />
                  </div>
                  <p className="font-display text-[24px] sm:text-[26px] text-[#F5EFE8]">
                    Drop photos or videos here (up to 1 GB)
                  </p>
                  <p className="text-[13px] text-[#A69C93] mt-2 max-w-lg mx-auto">
                    Single or bulk upload — <span className="text-[#F5EFE8]">JPG, PNG, WEBP, GIF, MP4, WEBM, MOV, M4V, MKV</span>. Large videos up to <span className="text-[#D4B276] font-mono">1 GB</span> store directly as raw binary Blobs in IndexedDB with auto-captured cover thumbnails.
                  </p>
                </div>

                {/* Browser Vault Storage Meter */}
                {storageInfo && storageInfo.quota > 0 && (
                  <div className="px-4 py-3 bg-[#100A0C] border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.1em]">
                      <span className="text-[#A69C93]">Browser Vault Storage</span>
                      <span className="text-[#D4B276] tabular-nums">
                        {formatBytes(storageInfo.usage)} used / {formatBytes(storageInfo.quota)} available
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#A8162C] via-[#FF4260] to-[#D4B276] transition-all"
                        style={{
                          width: `${Math.min(100, Math.max(1, (storageInfo.usage / storageInfo.quota) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Add by Image or Direct Video URL */}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Link2 className="w-4 h-4 text-[#A69C93] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="Or paste direct image / video URL (https://...mp4)"
                      className="w-full h-11 pl-10 pr-3 bg-[#140D10] border border-white/15 text-[13px] text-[#F5EFE8] placeholder:text-[#A69C93]/70 focus:border-[#D4B276]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleAddByUrl()}
                    className="h-11 px-5 bg-white/10 hover:bg-[#A8162C] border border-white/15 text-[12px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer shrink-0"
                  >
                    Add URL
                  </button>
                </div>

                {/* Pending Queue Previews */}
                {pendingPreviews.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <p className="text-[12px] uppercase tracking-[0.12em] text-[#D4B276] tabular-nums">
                        Ready to Publish ({pendingPreviews.length})
                      </p>
                      <button
                        type="button"
                        onClick={handleClearQueue}
                        className="text-[12px] text-[#A69C93] hover:text-[#FF4260] cursor-pointer"
                      >
                        Clear Queue
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {pendingPreviews.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-col gap-3 p-3 bg-[#140D10] border border-white/12"
                        >
                          <div className="flex gap-3">
                            {item.mediaType === 'video' ? (
                              <div className="relative w-24 h-28 bg-black border border-[#A8162C]/50 shrink-0 overflow-hidden">
                                <video
                                  src={item.videoPreviewUrl}
                                  poster={item.dataUrl}
                                  muted
                                  playsInline
                                  controls
                                  className="w-full h-full object-cover"
                                />
                                <span className="pointer-events-none absolute top-1 left-1 px-1.5 py-0.5 bg-[#A8162C] text-[9px] font-mono uppercase tracking-[0.08em] text-white">
                                  Video
                                </span>
                              </div>
                            ) : (
                              <img
                                src={item.dataUrl}
                                alt={item.name}
                                className="w-20 h-24 object-cover object-top border border-white/10 shrink-0"
                              />
                            )}
                            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                              <div>
                                <input
                                  type="text"
                                  value={item.name}
                                  onChange={(e) =>
                                    setPendingPreviews((prev) =>
                                      prev.map((x) =>
                                        x.id === item.id ? { ...x, name: e.target.value } : x
                                      )
                                    )
                                  }
                                  aria-label="Piece title"
                                  className="w-full px-2 py-1 bg-[#0B0708] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#D4B276]"
                                />
                                {item.mediaType === 'video' && (
                                  <p className="mt-1 font-mono text-[10px] text-[#D4B276] tabular-nums">
                                    {item.videoSizeBytes ? formatBytes(item.videoSizeBytes) : 'Stream URL'} · {item.videoMimeType || 'video/mp4'}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1">
                                  <span className="text-[12px] text-[#A69C93]">$</span>
                                  <input
                                    type="number"
                                    min={1}
                                    value={item.price}
                                    onChange={(e) =>
                                      setPendingPreviews((prev) =>
                                        prev.map((x) =>
                                          x.id === item.id
                                            ? { ...x, price: Number(e.target.value) }
                                            : x
                                        )
                                      )
                                    }
                                    aria-label="Piece price"
                                    className="w-20 px-2 py-1 bg-[#0B0708] border border-white/15 text-[12px] text-[#F5EFE8] tabular-nums focus:border-[#D4B276]"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveQueued(item.id)}
                                  aria-label="Remove from queue"
                                  className="p-1.5 text-[#A69C93] hover:text-[#FF4260] cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {item.mediaType === 'video' && (
                            <div className="flex items-center justify-between pt-2 border-t border-white/8 text-[11px]">
                              <span className="text-[#A69C93] truncate pr-2">
                                Cover thumbnail captured automatically
                              </span>
                              <label className="text-[#D4B276] hover:text-[#F5EFE8] underline underline-offset-4 cursor-pointer shrink-0">
                                Custom Cover
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    void handleReplacePoster(item.id, e.target.files?.[0]);
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right metadata panel */}
              <div className="lg:col-span-5 bg-[#100A0C] border border-white/12 p-5 sm:p-6 space-y-4 h-fit">
                <p className="text-[12px] uppercase tracking-[0.14em] text-[#C9A96E] pb-2 border-b border-white/10">
                  Collection &amp; Piece Details
                </p>

                <div>
                  <label className="block text-[12px] text-[#C6BCB3] mb-1.5">
                    Target Collection
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-11 px-3 bg-[#181013] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#C9A96E]"
                  >
                    {allCategories.map((c) => (
                      <option key={c} value={c} className="bg-[#181013]">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] text-[#C6BCB3] mb-1.5">
                      Default Price ($)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={basePrice}
                      onChange={(e) => setBasePrice(Number(e.target.value))}
                      className="w-full h-11 px-3 bg-[#181013] border border-white/15 text-[13px] text-[#F5EFE8] tabular-nums focus:border-[#C9A96E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#C6BCB3] mb-1.5">
                      Badge Tag
                    </label>
                    <select
                      value={tag}
                      onChange={(e) => setTag(e.target.value as Product['tag'] | '')}
                      className="w-full h-11 px-3 bg-[#181013] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#C9A96E]"
                    >
                      <option value="18+ Vault" className="bg-[#181013]">18+ Vault</option>
                      <option value="New Arrival" className="bg-[#181013]">New Arrival</option>
                      <option value="Limited" className="bg-[#181013]">Limited</option>
                      <option value="Bestseller" className="bg-[#181013]">Bestseller</option>
                      <option value="" className="bg-[#181013]">No Tag</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] text-[#C6BCB3] mb-1.5">
                    Color &amp; Swatch
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {COLOR_SWATCHES.map((sw) => (
                      <button
                        key={sw.name}
                        type="button"
                        onClick={() => {
                          setColorName(sw.name);
                          setColorHex(sw.hex);
                        }}
                        title={sw.name}
                        className={`w-7 h-7 border transition-transform cursor-pointer ${
                          colorHex === sw.hex
                            ? 'border-[#C9A96E] scale-110'
                            : 'border-white/25'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={colorName}
                      onChange={(e) => setColorName(e.target.value)}
                      className="col-span-2 h-10 px-3 bg-[#181013] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#C9A96E]"
                    />
                    <input
                      type="color"
                      value={colorHex}
                      onChange={(e) => setColorHex(e.target.value)}
                      aria-label="Custom swatch color"
                      className="h-10 w-full bg-[#181013] border border-white/15 cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] text-[#C6BCB3] mb-1.5">
                    Size Preset
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'swim', label: 'XS–XL' },
                        { id: 'bra', label: '32B–38D' },
                        { id: 'onesize', label: 'One Size' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSizePreset(p.id)}
                        className={`h-9 text-[12px] font-medium border transition-colors cursor-pointer ${
                          sizePreset === p.id
                            ? 'bg-[#F5EFE8] text-[#050304] border-[#F5EFE8]'
                            : 'bg-[#181013] text-[#F5EFE8] border-white/15 hover:border-[#C9A96E]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-[12px] text-[#C6BCB3] mb-1.5">Fabric</label>
                    <input
                      type="text"
                      value={fabric}
                      onChange={(e) => setFabric(e.target.value)}
                      className="w-full h-10 px-3 bg-[#181013] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#C9A96E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#C6BCB3] mb-1.5">Fit Note</label>
                    <input
                      type="text"
                      value={fit}
                      onChange={(e) => setFit(e.target.value)}
                      className="w-full h-10 px-3 bg-[#181013] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#C9A96E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#C6BCB3] mb-1.5">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full p-3 bg-[#181013] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#C9A96E] resize-none"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-[13px] text-[#F5EFE8] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={inVault}
                    onChange={(e) => setInVault(e.target.checked)}
                    className="w-4 h-4 accent-[#9E1B28]"
                  />
                  <span>Also highlight inside 18+ Private Vault</span>
                </label>

                <button
                  type="button"
                  disabled={isProcessing || pendingPreviews.length === 0}
                  onClick={() => void handlePublishUploads()}
                  className="w-full h-12 bg-[#9E1B28] hover:bg-[#C12B3A] disabled:opacity-40 disabled:cursor-not-allowed text-[#F5EFE8] text-[13px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer"
                >
                  {isProcessing
                    ? 'Saving to Vault...'
                    : `Publish ${pendingPreviews.length || ''} Item${pendingPreviews.length === 1 ? '' : 's'} Live`}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: MANAGE CATALOG */}
          {tab === 'catalog' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#A69C93] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Search title, SKU, color, or category..."
                    className="w-full h-10 pl-9 pr-3 bg-[#140D10] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#C9A96E]"
                  />
                </div>
                <select
                  value={catalogCatFilter}
                  onChange={(e) => setCatalogCatFilter(e.target.value)}
                  className="h-10 px-3 bg-[#140D10] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#C9A96E]"
                >
                  <option value="All" className="bg-[#140D10]">All Collections</option>
                  {allCategories.map((c) => (
                    <option key={c} value={c} className="bg-[#140D10]">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto border border-white/10 bg-[#0D080A]">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-white/10 bg-[#140D10] text-[11px] uppercase tracking-[0.1em] text-[#C9A96E]">
                    <tr>
                      <th className="py-3 px-4">Piece</th>
                      <th className="py-3 px-4">Collection</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Origin</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {filteredCatalog.map((item) => {
                      const isHidden = hiddenIds.includes(item.id);
                      return (
                        <tr
                          key={item.id}
                          className={`hover:bg-white/[0.03] transition-colors ${isHidden ? 'opacity-45' : ''}`}
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3 min-w-[220px]">
                              <div className="relative w-10 h-12 border border-white/10 shrink-0 overflow-hidden bg-black">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-full h-full object-cover object-top"
                                />
                                {item.mediaType === 'video' && (
                                  <span className="absolute bottom-0 inset-x-0 bg-[#A8162C]/90 text-[8px] font-mono text-center uppercase tracking-wider text-white">
                                    Film
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-[#F5EFE8] truncate">
                                  {item.name}
                                </p>
                                <p className="font-mono text-[11px] text-[#A69C93]">
                                  {item.sku} · {item.color}
                                  {item.videoSizeBytes ? ` · ${formatBytes(item.videoSizeBytes)}` : ''}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-[#C6BCB3] whitespace-nowrap">
                            {item.category}
                          </td>
                          <td className="py-3 px-4 font-mono tabular-nums text-[#F5EFE8]">
                            ${item.price}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`text-[11px] uppercase tracking-[0.08em] ${
                                item.mediaType === 'video'
                                  ? 'text-[#FF4260]'
                                  : item.isCustom
                                    ? 'text-[#D4B276]'
                                    : 'text-[#A69C93]'
                              }`}
                            >
                              {item.mediaType === 'video'
                                ? 'Video Upload'
                                : item.isCustom
                                  ? 'Photo Upload'
                                  : 'Built-In'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {item.isCustom && (
                                <button
                                  type="button"
                                  onClick={() => setEditingProduct(item)}
                                  title="Edit item"
                                  className="p-2 border border-white/12 hover:border-[#C9A96E] text-[#F5EFE8] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void onToggleHiddenProduct(item.id)}
                                title={isHidden ? 'Show on storefront' : 'Hide from storefront'}
                                className="p-2 border border-white/12 hover:border-[#C9A96E] text-[#F5EFE8] cursor-pointer"
                              >
                                {isHidden ? (
                                  <Eye className="w-3.5 h-3.5 text-[#C9A96E]" />
                                ) : (
                                  <EyeOff className="w-3.5 h-3.5" />
                                )}
                              </button>
                              {item.isCustom &&
                                (confirmDeleteId === item.id ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void onDeleteCustomProduct(item.id);
                                      setConfirmDeleteId(null);
                                      flashStatus(`Deleted "${item.name}".`);
                                    }}
                                    className="px-2.5 py-1.5 bg-[#9E1B28] text-[11px] uppercase tracking-[0.06em] cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(item.id)}
                                    title="Delete custom upload"
                                    className="p-2 border border-white/12 hover:border-[#E05260] text-[#E05260] cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Edit Custom Product Modal */}
              {editingProduct && (
                <div
                  className="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-4"
                  onClick={() => setEditingProduct(null)}
                >
                  <form
                    onSubmit={(e) => void handleSaveEdit(e)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[520px] bg-[#120B0E] border border-[#9E1B28]/50 p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <h3 className="font-display text-2xl">Edit Piece</h3>
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="p-1 text-[#A69C93] hover:text-[#F5EFE8] cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editingProduct.name}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        className="w-full h-10 px-3 bg-[#1A1014] border border-white/15 text-[13px] text-[#F5EFE8]"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <select
                          value={editingProduct.category}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, category: e.target.value })
                          }
                          className="h-10 px-3 bg-[#1A1014] border border-white/15 text-[13px] text-[#F5EFE8]"
                        >
                          {allCategories.map((c) => (
                            <option key={c} value={c} className="bg-[#1A1014]">
                              {c}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={1}
                          value={editingProduct.price}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              price: Number(e.target.value),
                            })
                          }
                          className="h-10 px-3 bg-[#1A1014] border border-white/15 text-[13px] text-[#F5EFE8] tabular-nums"
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={editingProduct.description}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            description: e.target.value,
                          })
                        }
                        className="w-full p-3 bg-[#1A1014] border border-white/15 text-[13px] text-[#F5EFE8]"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="px-4 py-2 border border-white/15 text-[12px] uppercase cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-[#9E1B28] hover:bg-[#C12B3A] text-[12px] font-medium uppercase tracking-[0.08em] cursor-pointer"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: COLLECTIONS MANAGER */}
          {tab === 'collections' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form
                onSubmit={(e) => void handleCreateCollection(e)}
                className="lg:col-span-5 bg-[#100A0C] border border-white/12 p-6 space-y-4 h-fit"
              >
                <p className="text-[12px] uppercase tracking-[0.14em] text-[#C9A96E]">
                  Create Custom Collection
                </p>
                <p className="text-[13px] text-[#A69C93] leading-[1.6]">
                  Any new collection you create appears immediately as a live filter tab on the storefront and inside your upload dropdown.
                </p>
                <input
                  type="text"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  placeholder="e.g. Latex Noir, VIP Drops, Bedroom Lace"
                  className="w-full h-11 px-3 bg-[#181013] border border-white/15 text-[14px] text-[#F5EFE8] focus:border-[#C9A96E]"
                />
                {collectionError && (
                  <p className="text-[12px] text-[#E05260]">{collectionError}</p>
                )}
                <button
                  type="submit"
                  className="w-full h-11 bg-[#9E1B28] hover:bg-[#C12B3A] text-[#F5EFE8] text-[12px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer"
                >
                  Create Collection
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {allCategories.map((cat) => {
                  const isCustom = customCategories.includes(cat);
                  const count = allProducts.filter((p) => p.category === cat).length;
                  return (
                    <div
                      key={cat}
                      className="flex items-center justify-between p-4 bg-[#100A0C] border border-white/10"
                    >
                      <div>
                        <p className="text-[15px] font-medium text-[#F5EFE8]">{cat}</p>
                        <p className="text-[12px] text-[#A69C93] tabular-nums mt-0.5">
                          {count} {count === 1 ? 'piece' : 'pieces'} ·{' '}
                          {isCustom ? 'Custom Collection' : 'Core Collection'}
                        </p>
                      </div>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => {
                            void onDeleteCategory(cat);
                            flashStatus(`Removed custom collection "${cat}".`);
                          }}
                          title="Delete empty custom collection"
                          className="p-2 border border-white/12 hover:border-[#E05260] text-[#E05260] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: ORDERS & INBOX */}
          {tab === 'orders' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <p className="text-[12px] uppercase tracking-[0.14em] text-[#D4B276]">
                  Orders ({orders.length})
                </p>
                {orders.length === 0 ? (
                  <div className="py-16 text-center bg-[#100A0C] border border-white/10">
                    <ShoppingBag className="w-8 h-8 text-[#C9A96E] mx-auto mb-3" />
                    <p className="font-display text-2xl text-[#F5EFE8]">No orders logged yet</p>
                    <p className="text-[13px] text-[#A69C93] mt-2">
                      Orders placed through the storefront bag appear here automatically.
                    </p>
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.orderNumber}
                      className="p-5 bg-[#100A0C] border border-white/10 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                        <div>
                          <p className="font-mono text-[13px] text-[#C9A96E]">
                            #{order.orderNumber} · {order.createdAt}
                          </p>
                          <p className="text-[14px] text-[#F5EFE8] mt-0.5">
                            {order.customer.fullName} — {order.customer.phone}
                            {order.customer.email ? ` · ${order.customer.email}` : ''}
                          </p>
                          <p className="text-[12px] text-[#A69C93]">
                            {order.customer.address}, {order.customer.city} {order.customer.postalCode}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-[18px] text-[#F5EFE8] tabular-nums">
                            ${order.total}
                          </p>
                          {order.discount && order.discount > 0 && (
                            <p className="text-[10px] font-mono text-[#D4B276]">
                              {order.promoCode}: −${order.discount}
                            </p>
                          )}
                          <p className="text-[11px] uppercase tracking-[0.08em] text-[#E05260]">
                            {order.paymentMethod === 'COD'
                              ? 'Cash on Delivery'
                              : order.paymentMethod === 'BKASH'
                                ? 'bKash'
                                : order.paymentMethod === 'NAGAD'
                                  ? 'Nagad'
                                  : order.paymentMethod === 'ROCKET'
                                    ? 'Rocket'
                                    : 'Card'}
                          </p>
                          {order.paymentRef && (
                            <p className="text-[10px] font-mono text-[#D4B276]">
                              Ref: {order.paymentRef}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="space-y-1 text-[13px] text-[#C6BCB3]">
                        {order.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between gap-4">
                            <span>
                              {it.quantity}× {it.name} ({it.size})
                            </span>
                            <span className="font-mono tabular-nums">${it.price * it.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Customer Inquiries Inbox */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-white/10">
                <div className="p-5 bg-[#100A0C] border border-white/10 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12px] uppercase tracking-[0.14em] text-[#D4B276]">
                      Customer Inquiries ({inquiries.length})
                    </p>
                    {inquiries.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setInquiries([]);
                          try {
                            localStorage.removeItem('sexhouse_inquiries_v1');
                          } catch {
                            // ignore
                          }
                          flashStatus('Cleared customer inquiries.');
                        }}
                        className="text-[11px] text-[#A69C93] hover:text-[#FF4260] cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                  {inquiries.length === 0 ? (
                    <p className="text-[13px] text-[#A69C93]">
                      Messages submitted through the Contact Concierge modal appear here.
                    </p>
                  ) : (
                    <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                      {inquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className="p-3.5 bg-[#160E11] border border-white/10 space-y-1.5 text-[13px]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[#F5EFE8]">{inq.name}</span>
                            <span className="text-[11px] font-mono text-[#A69C93]">
                              {new Date(inq.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {inq.email && (
                            <p className="text-[12px] text-[#D4B276]">{inq.email}</p>
                          )}
                          <p className="text-[#C6BCB3] leading-[1.5]">{inq.message}</p>
                          {inq.email && (
                            <a
                              href={`mailto:${inq.email}?subject=${encodeURIComponent('Re: BIKINI HOUSE Inquiry')}`}
                              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.08em] text-[#FF4260] hover:text-[#F5EFE8] pt-1"
                            >
                              <Mail className="w-3 h-3" /> Reply via Email
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Private List Subscribers */}
                <div className="p-5 bg-[#100A0C] border border-white/10 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12px] uppercase tracking-[0.14em] text-[#D4B276]">
                      Private List Subscribers ({subscribers.length})
                    </p>
                    {subscribers.length > 0 && (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard?.writeText(subscribers.join(', '));
                            flashStatus('Copied all subscriber emails.');
                          }}
                          className="inline-flex items-center gap-1 text-[11px] text-[#D4B276] hover:text-[#F5EFE8] cursor-pointer"
                        >
                          <Copy className="w-3 h-3" /> Copy All
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSubscribers([]);
                            try {
                              localStorage.removeItem('sexhouse_subscribers_v1');
                            } catch {
                              // ignore
                            }
                            flashStatus('Cleared subscriber list.');
                          }}
                          className="text-[11px] text-[#A69C93] hover:text-[#FF4260] cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>
                  {subscribers.length === 0 ? (
                    <p className="text-[13px] text-[#A69C93]">
                      Emails submitted in the Footer Private List signup appear here.
                    </p>
                  ) : (
                    <ul className="divide-y divide-white/8 max-h-[340px] overflow-y-auto text-[13px]">
                      {subscribers.map((email) => (
                        <li key={email} className="py-2 flex items-center justify-between gap-2">
                          <span className="text-[#F5EFE8] truncate">{email}</span>
                          <a
                            href={`mailto:${email}`}
                            className="text-[11px] text-[#D4B276] hover:text-[#F5EFE8] shrink-0"
                          >
                            Email
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: BACKUP & RESTORE */}
          {tab === 'backup' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 bg-[#100A0C] border border-white/12 space-y-4">
                <Download className="w-6 h-6 text-[#C9A96E]" />
                <h3 className="font-display text-2xl">Export Catalog Backup</h3>
                <p className="text-[13px] text-[#A69C93] leading-[1.65]">
                  Download a JSON snapshot of your uploaded photos, video metadata/URLs, custom collections, and hidden-item settings. Raw local video files (up to 1 GB) remain stored directly in this browser&apos;s IndexedDB vault.
                </p>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="px-6 py-3 bg-[#9E1B28] hover:bg-[#C12B3A] text-[12px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer"
                >
                  Download Backup JSON
                </button>
              </div>

              <div className="p-6 bg-[#100A0C] border border-white/12 space-y-4">
                <RotateCcw className="w-6 h-6 text-[#C9A96E]" />
                <h3 className="font-display text-2xl">Restore Backup File</h3>
                <p className="text-[13px] text-[#A69C93] leading-[1.65]">
                  Import a previously exported BIKINI HOUSE backup JSON to restore your custom collections and uploaded photos instantly.
                </p>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => void handleImportJson(e)}
                />
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="px-6 py-3 border border-[#C9A96E] hover:bg-[#C9A96E] hover:text-[#050304] text-[12px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer"
                >
                  Import Backup JSON
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
