import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  LayoutGrid,
  Link2,
  MousePointerClick,
  Palette,
  Plus,
  Save,
  SlidersHorizontal,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import {
  MAX_VIDEO_BYTES,
  captureVideoPoster,
  deleteMediaBlob,
  fileToOptimizedDataUrl,
  formatBytes,
  isVideoFile,
  isVideoUrl,
  saveMediaBlob,
} from '../utils/adminStore';
import {
  BLOCK_POSITION_OPTIONS,
  BLOCK_TEMPLATES,
  BODY_FONT_OPTIONS,
  DISPLAY_FONT_OPTIONS,
  SECTION_META,
  createDefaultBlock,
} from './blockHelpers';
import { BlockInspectorForm } from './BlockInspectorForm';
import {
  DEFAULT_SITE_CONFIG,
  type BlockPosition,
  type CustomBlock,
  type CustomBlockType,
  type CustomMediaSlot,
  type Product,
  type SectionId,
  type SiteConfig,
} from '../types';

type SlotKey =
  | 'heroMedia'
  | 'poolSlot1'
  | 'poolSlot2'
  | 'moodLeftSlot'
  | 'moodRightSlot'
  | 'ageGateBg';

interface VisualBuilderDrawerProps {
  open: boolean;
  activeTarget: string;
  siteConfig: SiteConfig;
  allProducts: Product[];
  canUndo: boolean;
  onSelectTarget: (target: string) => void;
  onUpdateSiteConfig: (next: SiteConfig) => Promise<void>;
  onUndo: () => void;
  onOpenFullAdmin: () => void;
  onClose: () => void;
  onStatus: (msg: string) => void;
}

const INPUT_CLS =
  'w-full h-9 px-3 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8] focus:border-[#D4B276]';
const LABEL_CLS = 'block text-[10px] font-mono uppercase tracking-[0.12em] text-[#B8AEA5] mb-1';

function CompactMediaEditor({
  slotKey,
  label,
  slot,
  allProducts,
  showCaptions = false,
  onChange,
  onStatus,
}: {
  slotKey: SlotKey;
  label: string;
  slot: CustomMediaSlot;
  allProducts: Product[];
  showCaptions?: boolean;
  onChange: (next: CustomMediaSlot) => Promise<void>;
  onStatus: (msg: string) => void;
}) {
  const [urlVal, setUrlVal] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/') && !isVideoFile(file)) {
      onStatus('Drop a valid photo or video file.');
      return;
    }
    setBusy(true);
    try {
      const blobKey = `site-blob-${slotKey}`;
      if (isVideoFile(file)) {
        if (file.size > MAX_VIDEO_BYTES) {
          onStatus('Video exceeds 1 GB limit.');
          return;
        }
        if (slot.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(slot.videoUrl);
        const poster = await captureVideoPoster(file);
        await saveMediaBlob(blobKey, file);
        await onChange({
          ...slot,
          mode: 'custom',
          mediaType: 'video',
          imageUrl: poster,
          videoUrl: URL.createObjectURL(file),
          videoBlobId: blobKey,
          videoSizeBytes: file.size,
        });
        onStatus(`Saved video (${formatBytes(file.size)}) to ${label}.`);
      } else {
        if (slot.videoBlobId) {
          if (slot.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(slot.videoUrl);
          await deleteMediaBlob(slot.videoBlobId);
        }
        const dataUrl = await fileToOptimizedDataUrl(file, 1600, 0.88);
        await onChange({
          ...slot,
          mode: 'custom',
          mediaType: 'image',
          imageUrl: dataUrl,
          videoUrl: undefined,
          videoBlobId: undefined,
          videoSizeBytes: undefined,
        });
        onStatus(`Updated photo for ${label}.`);
      }
    } finally {
      setBusy(false);
    }
  };

  const applyUrl = async () => {
    const clean = urlVal.trim();
    if (!clean) return;
    setBusy(true);
    try {
      if (slot.videoBlobId) {
        if (slot.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(slot.videoUrl);
        await deleteMediaBlob(slot.videoBlobId);
      }
      if (isVideoUrl(clean)) {
        const poster = await captureVideoPoster(clean);
        await onChange({
          ...slot,
          mode: 'custom',
          mediaType: 'video',
          imageUrl: poster,
          videoUrl: clean,
          videoBlobId: undefined,
        });
      } else {
        await onChange({
          ...slot,
          mode: 'custom',
          mediaType: 'image',
          imageUrl: clean,
          videoUrl: undefined,
          videoBlobId: undefined,
        });
      }
      setUrlVal('');
      onStatus(`Updated ${label} URL.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-3 bg-[#0C0709] border border-white/12 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-[#F5EFE8]">{label}</span>
        {slot.mode === 'custom' && (
          <button
            type="button"
            onClick={() => void onChange({ ...DEFAULT_SITE_CONFIG[slotKey] })}
            className="text-[10px] text-[#FF4260] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" /> Reset
          </button>
        )}
      </div>

      {slot.mode === 'custom' && slot.mediaType === 'video' && slot.videoUrl ? (
        <video
          src={slot.videoUrl}
          poster={slot.imageUrl}
          muted
          autoPlay
          loop
          playsInline
          controls
          className="w-full aspect-video object-cover bg-black border border-white/10"
        />
      ) : slot.mode === 'custom' && slot.imageUrl ? (
        <img
          src={slot.imageUrl}
          alt={label}
          className="w-full aspect-video object-cover object-top border border-white/10"
        />
      ) : null}

      <button
        type="button"
        disabled={busy}
        onClick={() => fileRef.current?.click()}
        className="w-full h-9 border border-dashed border-white/25 hover:border-[#D4B276] bg-[#140D10] inline-flex items-center justify-center gap-2 text-[11px] text-[#F5EFE8] cursor-pointer"
      >
        <ImagePlus className="w-3.5 h-3.5 text-[#D4B276]" />
        <Film className="w-3.5 h-3.5 text-[#FF4260]" />
        {busy ? 'Saving...' : 'Upload Photo or Video (up to 1 GB)'}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*,video/*,.mp4,.webm,.mov,.m4v,.mkv"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      <div className="flex gap-1.5">
        <div className="relative flex-1">
          <Link2 className="w-3 h-3 text-[#A69C93] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="url"
            value={urlVal}
            onChange={(e) => setUrlVal(e.target.value)}
            placeholder="Paste photo or .mp4 URL..."
            className="w-full h-8 pl-7 pr-2 bg-[#140D10] border border-white/15 text-[11px] text-[#F5EFE8]"
          />
        </div>
        <button
          type="button"
          onClick={() => void applyUrl()}
          className="px-3 h-8 bg-white/10 hover:bg-[#A8162C] text-[10px] uppercase tracking-wider cursor-pointer"
        >
          Set
        </button>
      </div>

      <select
        defaultValue=""
        onChange={(e) => {
          const p = allProducts.find((x) => x.id === e.target.value);
          if (p) {
            void onChange({
              ...slot,
              mode: 'custom',
              mediaType: p.mediaType === 'video' && p.videoUrl ? 'video' : 'image',
              imageUrl: p.image,
              videoUrl: p.mediaType === 'video' ? p.videoUrl : undefined,
              videoBlobId: p.mediaType === 'video' ? p.videoBlobId : undefined,
              headline: slot.headline || p.name,
            });
          }
          e.target.value = '';
        }}
        className="w-full h-8 px-2 bg-[#140D10] border border-white/15 text-[11px] text-[#F5EFE8]"
      >
        <option value="">Or pick from catalog...</option>
        {allProducts.map((p) => (
          <option key={p.id} value={p.id} className="bg-[#140D10]">
            {p.mediaType === 'video' ? '[VIDEO] ' : ''}{p.name}
          </option>
        ))}
      </select>

      {showCaptions && (
        <div className="grid grid-cols-2 gap-1.5">
          <input
            type="text"
            value={slot.label ?? ''}
            onChange={(e) => void onChange({ ...slot, label: e.target.value })}
            placeholder="Eyebrow label"
            className="h-8 px-2 bg-[#140D10] border border-white/15 text-[11px] text-[#F5EFE8]"
          />
          <input
            type="text"
            value={slot.headline ?? ''}
            onChange={(e) => void onChange({ ...slot, headline: e.target.value })}
            placeholder="Caption title"
            className="h-8 px-2 bg-[#140D10] border border-white/15 text-[11px] text-[#F5EFE8]"
          />
        </div>
      )}
    </div>
  );
}

export function VisualBuilderDrawer({
  open,
  activeTarget,
  siteConfig,
  allProducts,
  canUndo,
  onSelectTarget,
  onUpdateSiteConfig,
  onUndo,
  onOpenFullAdmin,
  onClose,
  onStatus,
}: VisualBuilderDrawerProps) {
  const [savedFlash, setSavedFlash] = useState(false);
  const [newPos, setNewPos] = useState<BlockPosition>('after-hero');
  const logoRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const patch = (partial: Partial<SiteConfig>) => {
    void onUpdateSiteConfig({ ...siteConfig, ...partial });
  };

  const handleSave = async () => {
    await onUpdateSiteConfig(siteConfig);
    setSavedFlash(true);
    onStatus('All visual edits saved live!');
    window.setTimeout(() => setSavedFlash(false), 2000);
  };

  const handleAddBlock = async (type: CustomBlockType) => {
    const blk = createDefaultBlock(type, newPos);
    await onUpdateSiteConfig({
      ...siteConfig,
      customBlocks: [...siteConfig.customBlocks, blk],
    });
    onSelectTarget(`block:${blk.id}`);
    onStatus(`Inserted new ${type} block live!`);
  };

  const activeBlock: CustomBlock | null = activeTarget.startsWith('block:')
    ? siteConfig.customBlocks.find((b) => b.id === activeTarget.slice(6)) ?? null
    : null;

  const handleMoveSection = async (idx: number, dir: -1 | 1) => {
    const order = [...siteConfig.sectionOrder];
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    const [moved] = order.splice(idx, 1);
    order.splice(target, 0, moved);
    await onUpdateSiteConfig({ ...siteConfig, sectionOrder: order });
  };

  const targetTitle: Record<string, string> = {
    brand: 'Header, Logo & Nav',
    hero: 'Hero Section',
    vault: 'Private Vault',
    collection: 'Product Catalog',
    pool: 'Midnight Pool Banners',
    mood: 'Behind Closed Doors',
    lookbook: 'After-Hours Lookbook',
    footer: 'Footer & Links',
    ageGate: '18+ Age Gate',
    theme: 'Global Theme & Fonts',
    sections: 'Section Order & Visibility',
    'add-element': '+ Add New Element',
  };

  const quickTabs = [
    { key: 'add-element', label: '+ Element', icon: <Plus className="w-3.5 h-3.5" /> },
    { key: 'sections', label: 'Sections', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
    { key: 'theme', label: 'Theme', icon: <Palette className="w-3.5 h-3.5" /> },
  ];

  return (
    <>
      {/* Floating Top Builder Bar */}
      <div className="fixed top-0 inset-x-0 z-[80] h-12 px-3 sm:px-5 bg-[#0A0406]/95 backdrop-blur-md border-b border-[#D4B276]/60 shadow-2xl flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#D4B276] text-[#050304] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] shrink-0">
            <MousePointerClick className="w-3.5 h-3.5" />
            Live Builder
          </span>
          <span className="hidden md:inline text-[12px] text-[#C6BCB3] truncate">
            Click any highlighted part on the website to edit it instantly
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {quickTabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => onSelectTarget(t.key)}
              className={`hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 text-[11px] uppercase tracking-wider border cursor-pointer ${
                activeTarget === t.key
                  ? 'border-[#D4B276] bg-[#D4B276]/20 text-[#D4B276]'
                  : 'border-white/15 text-[#F5EFE8] hover:border-[#D4B276]/60'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              title="Undo last edit"
              className="h-8 px-2.5 inline-flex items-center gap-1 border border-white/15 text-[11px] text-[#F5EFE8] hover:border-[#D4B276] cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Undo</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenFullAdmin}
            title="Open Full Admin Studio"
            className="h-8 px-2.5 inline-flex items-center gap-1 border border-white/15 text-[11px] text-[#D4B276] hover:bg-white/10 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Admin</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            className={`h-8 px-3 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider cursor-pointer ${
              savedFlash ? 'bg-[#1F5E3B] text-white' : 'bg-[#A8162C] hover:bg-[#D6203C] text-white'
            }`}
          >
            {savedFlash ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {savedFlash ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-2.5 inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 text-[11px] uppercase tracking-wider text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Done
          </button>
        </div>
      </div>

      {/* Right-Side Floating Inspector Drawer */}
      <aside
        aria-label="Live Visual Editor Inspector"
        className="fixed top-12 right-0 bottom-0 z-[79] w-full sm:w-[390px] bg-[#0B0608]/97 backdrop-blur-lg border-l border-[#D4B276]/40 shadow-[-16px_0_40px_rgba(0,0,0,0.7)] flex flex-col"
      >
        <div className="px-4 py-3 border-b border-white/12 flex items-center justify-between gap-2 shrink-0 bg-[#12080B]">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D4B276]">
              Editing Part
            </p>
            <h3 className="font-display text-[20px] text-[#F5EFE8] leading-tight">
              {activeBlock ? `${activeBlock.type} Block` : targetTitle[activeTarget] || 'Site Editor'}
            </h3>
          </div>
          <select
            value={activeBlock ? 'add-element' : activeTarget}
            onChange={(e) => onSelectTarget(e.target.value)}
            className="h-8 px-2 bg-[#140D10] border border-white/15 text-[11px] text-[#F5EFE8] max-w-[145px]"
          >
            <option value="hero" className="bg-[#140D10]">Hero</option>
            <option value="brand" className="bg-[#140D10]">Header &amp; Logo</option>
            <option value="vault" className="bg-[#140D10]">Private Vault</option>
            <option value="collection" className="bg-[#140D10]">Catalog</option>
            <option value="pool" className="bg-[#140D10]">Midnight Pool</option>
            <option value="mood" className="bg-[#140D10]">Closed Doors</option>
            <option value="lookbook" className="bg-[#140D10]">Lookbook</option>
            <option value="footer" className="bg-[#140D10]">Footer</option>
            <option value="ageGate" className="bg-[#140D10]">18+ Age Gate</option>
            <option value="theme" className="bg-[#140D10]">Theme &amp; Fonts</option>
            <option value="sections" className="bg-[#140D10]">Section Order</option>
            <option value="add-element" className="bg-[#140D10]">+ Add Element</option>
          </select>
        </div>

        {/* Scrollable Inspector Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeBlock && (
            <BlockInspectorForm
              block={activeBlock}
              allProducts={allProducts}
              onChange={async (updated) => {
                await onUpdateSiteConfig({
                  ...siteConfig,
                  customBlocks: siteConfig.customBlocks.map((b) =>
                    b.id === updated.id ? updated : b
                  ),
                });
              }}
              onDuplicate={() => {
                const copy: CustomBlock = {
                  ...activeBlock,
                  id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  title: activeBlock.title ? `${activeBlock.title} (Copy)` : undefined,
                  media: activeBlock.media ? { ...activeBlock.media, videoBlobId: undefined } : undefined,
                  gallery: activeBlock.gallery?.map((g) => ({
                    ...g,
                    id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    videoBlobId: undefined,
                  })),
                };
                void onUpdateSiteConfig({
                  ...siteConfig,
                  customBlocks: [...siteConfig.customBlocks, copy],
                });
                onSelectTarget(`block:${copy.id}`);
              }}
              onDelete={() => {
                void onUpdateSiteConfig({
                  ...siteConfig,
                  customBlocks: siteConfig.customBlocks.filter((b) => b.id !== activeBlock.id),
                });
                onSelectTarget('add-element');
              }}
              onStatus={onStatus}
            />
          )}

          {!activeBlock && activeTarget === 'add-element' && (
            <div className="space-y-3">
              <div>
                <label className={LABEL_CLS}>Insert Position</label>
                <select
                  value={newPos}
                  onChange={(e) => setNewPos(e.target.value as BlockPosition)}
                  className={INPUT_CLS}
                >
                  {BLOCK_POSITION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-[#140D10]">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {BLOCK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.type}
                    type="button"
                    onClick={() => void handleAddBlock(tpl.type)}
                    className="p-3 bg-[#140D10] border border-white/12 hover:border-[#D4B276] hover:bg-[#A8162C]/20 text-left flex items-start justify-between gap-2 cursor-pointer"
                  >
                    <div>
                      <p className="text-[12px] font-medium text-[#F5EFE8]">{tpl.label}</p>
                      <p className="text-[11px] text-[#A69C93] mt-0.5">{tpl.description}</p>
                    </div>
                    <Plus className="w-4 h-4 text-[#D4B276] shrink-0 mt-0.5" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {!activeBlock && activeTarget === 'brand' && (
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-[#140D10] border border-white/12">
                <img
                  src={siteConfig.customLogoUrl || '/logo-mark.png?v=2'}
                  alt="Logo"
                  className="w-12 h-12 rounded-full object-cover border border-[#D4B276]/50"
                />
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => logoRef.current?.click()}
                    className="px-3 py-1.5 bg-[#A8162C] text-[11px] uppercase tracking-wider text-white cursor-pointer"
                  >
                    Upload Logo
                  </button>
                  {siteConfig.customLogoUrl && (
                    <button
                      type="button"
                      onClick={() => patch({ customLogoUrl: undefined })}
                      className="ml-2 text-[11px] text-[#A69C93] hover:text-white cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                  <input
                    ref={logoRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const dataUrl = await fileToOptimizedDataUrl(f, 512, 0.9);
                        patch({ customLogoUrl: dataUrl });
                      }
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLS}>Brand Primary</label>
                  <input
                    type="text"
                    value={siteConfig.brandNamePrimary}
                    onChange={(e) => patch({ brandNamePrimary: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Script Accent</label>
                  <input
                    type="text"
                    value={siteConfig.brandNameScript}
                    onChange={(e) => patch({ brandNameScript: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Logo Sub-Tagline</label>
                <input
                  type="text"
                  value={siteConfig.brandTagline}
                  onChange={(e) => patch({ brandTagline: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <label className="flex items-center gap-2 text-[12px] text-[#F5EFE8] pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={siteConfig.showAnnouncement}
                  onChange={(e) => patch({ showAnnouncement: e.target.checked })}
                  className="w-4 h-4 accent-[#A8162C]"
                />
                Show Top Announcement Bar
              </label>
              <input
                type="text"
                value={siteConfig.announcementText}
                onChange={(e) => patch({ announcementText: e.target.value })}
                className={INPUT_CLS}
              />
              <div className="pt-2 border-t border-white/10 space-y-2">
                <p className={LABEL_CLS}>Header Menu Link Labels</p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['couture', 'Link 1 (Vault)'],
                      ['swimwear', 'Link 2 (Swim)'],
                      ['metallic', 'Link 3 (Metallic)'],
                      ['intimates', 'Link 4 (Intimates)'],
                      ['search', 'Search Label'],
                      ['bag', 'Bag Label'],
                    ] as const
                  ).map(([k, lbl]) => (
                    <div key={k}>
                      <label className="block text-[9px] text-[#A69C93] mb-0.5">{lbl}</label>
                      <input
                        type="text"
                        value={siteConfig.navLabels[k]}
                        onChange={(e) =>
                          patch({ navLabels: { ...siteConfig.navLabels, [k]: e.target.value } })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {!activeBlock && activeTarget === 'hero' && (
            <div className="space-y-3">
              <CompactMediaEditor
                slotKey="heroMedia"
                label="Hero Right Photo / Video"
                slot={siteConfig.heroMedia}
                allProducts={allProducts}
                showCaptions
                onChange={(next) => onUpdateSiteConfig({ ...siteConfig, heroMedia: next })}
                onStatus={onStatus}
              />
              <div>
                <label className={LABEL_CLS}>Eyebrow</label>
                <input
                  type="text"
                  value={siteConfig.heroEyebrow}
                  onChange={(e) => patch({ heroEyebrow: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Headline Start</label>
                <input
                  type="text"
                  value={siteConfig.heroTitlePrefix}
                  onChange={(e) => patch({ heroTitlePrefix: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLS}>Crimson Italic</label>
                  <input
                    type="text"
                    value={siteConfig.heroTitleAccent}
                    onChange={(e) => patch({ heroTitleAccent: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Headline End</label>
                  <input
                    type="text"
                    value={siteConfig.heroTitleSuffix}
                    onChange={(e) => patch({ heroTitleSuffix: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Subtitle Copy</label>
                <textarea
                  rows={3}
                  value={siteConfig.heroSubtitle}
                  onChange={(e) => patch({ heroSubtitle: e.target.value })}
                  className="w-full p-2.5 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLS}>Primary Button</label>
                  <input
                    type="text"
                    value={siteConfig.heroPrimaryCta}
                    onChange={(e) => patch({ heroPrimaryCta: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Reel Button</label>
                  <input
                    type="text"
                    value={siteConfig.heroReelCta}
                    onChange={(e) => patch({ heroReelCta: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
            </div>
          )}

          {!activeBlock && activeTarget === 'vault' && (
            <div className="space-y-3">
              <div>
                <label className={LABEL_CLS}>Eyebrow</label>
                <input
                  type="text"
                  value={siteConfig.vaultEyebrow}
                  onChange={(e) => patch({ vaultEyebrow: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Title Start</label>
                <input
                  type="text"
                  value={siteConfig.vaultTitlePrefix}
                  onChange={(e) => patch({ vaultTitlePrefix: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Crimson Italic</label>
                <input
                  type="text"
                  value={siteConfig.vaultTitleAccent}
                  onChange={(e) => patch({ vaultTitleAccent: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Title End</label>
                <input
                  type="text"
                  value={siteConfig.vaultTitleSuffix}
                  onChange={(e) => patch({ vaultTitleSuffix: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Button Text</label>
                <input
                  type="text"
                  value={siteConfig.vaultCta}
                  onChange={(e) => patch({ vaultCta: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          )}

          {!activeBlock && activeTarget === 'collection' && (
            <div className="space-y-3">
              <div>
                <label className={LABEL_CLS}>Section Eyebrow</label>
                <input
                  type="text"
                  value={siteConfig.collectionEyebrow}
                  onChange={(e) => patch({ collectionEyebrow: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Section Title</label>
                <input
                  type="text"
                  value={siteConfig.collectionTitle}
                  onChange={(e) => patch({ collectionTitle: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          )}

          {!activeBlock && activeTarget === 'pool' && (
            <div className="space-y-3">
              <div>
                <label className={LABEL_CLS}>Title Start</label>
                <input
                  type="text"
                  value={siteConfig.poolTitlePrefix}
                  onChange={(e) => patch({ poolTitlePrefix: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLS}>Italic Word</label>
                  <input
                    type="text"
                    value={siteConfig.poolTitleAccent}
                    onChange={(e) => patch({ poolTitleAccent: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Title End</label>
                  <input
                    type="text"
                    value={siteConfig.poolTitleSuffix}
                    onChange={(e) => patch({ poolTitleSuffix: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <CompactMediaEditor
                slotKey="poolSlot1"
                label="Left Widescreen Slot 01"
                slot={siteConfig.poolSlot1}
                allProducts={allProducts}
                showCaptions
                onChange={(next) => onUpdateSiteConfig({ ...siteConfig, poolSlot1: next })}
                onStatus={onStatus}
              />
              <CompactMediaEditor
                slotKey="poolSlot2"
                label="Right Widescreen Slot 02"
                slot={siteConfig.poolSlot2}
                allProducts={allProducts}
                showCaptions
                onChange={(next) => onUpdateSiteConfig({ ...siteConfig, poolSlot2: next })}
                onStatus={onStatus}
              />
            </div>
          )}

          {!activeBlock && activeTarget === 'mood' && (
            <div className="space-y-3">
              <div>
                <label className={LABEL_CLS}>Title Start</label>
                <input
                  type="text"
                  value={siteConfig.moodTitlePrefix}
                  onChange={(e) => patch({ moodTitlePrefix: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLS}>Italic Word</label>
                  <input
                    type="text"
                    value={siteConfig.moodTitleAccent}
                    onChange={(e) => patch({ moodTitleAccent: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Title End</label>
                  <input
                    type="text"
                    value={siteConfig.moodTitleSuffix}
                    onChange={(e) => patch({ moodTitleSuffix: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <textarea
                rows={2}
                value={siteConfig.moodSubtitle}
                onChange={(e) => patch({ moodSubtitle: e.target.value })}
                className="w-full p-2.5 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8]"
              />
              <input
                type="text"
                value={siteConfig.moodCta}
                onChange={(e) => patch({ moodCta: e.target.value })}
                className={INPUT_CLS}
              />
              <CompactMediaEditor
                slotKey="moodLeftSlot"
                label="Left Portrait"
                slot={siteConfig.moodLeftSlot}
                allProducts={allProducts}
                onChange={(next) => onUpdateSiteConfig({ ...siteConfig, moodLeftSlot: next })}
                onStatus={onStatus}
              />
              <CompactMediaEditor
                slotKey="moodRightSlot"
                label="Right Portrait"
                slot={siteConfig.moodRightSlot}
                allProducts={allProducts}
                onChange={(next) => onUpdateSiteConfig({ ...siteConfig, moodRightSlot: next })}
                onStatus={onStatus}
              />
            </div>
          )}

          {!activeBlock && activeTarget === 'lookbook' && (
            <div className="space-y-3">
              <div>
                <label className={LABEL_CLS}>Eyebrow</label>
                <input
                  type="text"
                  value={siteConfig.lookbookEyebrow}
                  onChange={(e) => patch({ lookbookEyebrow: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Title Start</label>
                <input
                  type="text"
                  value={siteConfig.lookbookTitlePrefix}
                  onChange={(e) => patch({ lookbookTitlePrefix: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLS}>Gold Italic</label>
                  <input
                    type="text"
                    value={siteConfig.lookbookTitleAccent}
                    onChange={(e) => patch({ lookbookTitleAccent: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Title End</label>
                  <input
                    type="text"
                    value={siteConfig.lookbookTitleSuffix}
                    onChange={(e) => patch({ lookbookTitleSuffix: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Subtitle</label>
                <textarea
                  rows={3}
                  value={siteConfig.lookbookSubtitle}
                  onChange={(e) => patch({ lookbookSubtitle: e.target.value })}
                  className="w-full p-2.5 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8]"
                />
              </div>
            </div>
          )}

          {!activeBlock && activeTarget === 'footer' && (
            <div className="space-y-3">
              <div>
                <label className={LABEL_CLS}>Footer Bio</label>
                <textarea
                  rows={3}
                  value={siteConfig.footerBio}
                  onChange={(e) => patch({ footerBio: e.target.value })}
                  className="w-full p-2.5 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLS}>Column 1 Title</label>
                  <input
                    type="text"
                    value={siteConfig.footerCollectionsHeading}
                    onChange={(e) => patch({ footerCollectionsHeading: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Column 2 Title</label>
                  <input
                    type="text"
                    value={siteConfig.footerCareHeading}
                    onChange={(e) => patch({ footerCareHeading: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Newsletter Heading</label>
                <input
                  type="text"
                  value={siteConfig.footerNewsletterHeading}
                  onChange={(e) => patch({ footerNewsletterHeading: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Newsletter Description</label>
                <textarea
                  rows={2}
                  value={siteConfig.footerNewsletterCopy}
                  onChange={(e) => patch({ footerNewsletterCopy: e.target.value })}
                  className="w-full p-2.5 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8]"
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Copyright Line</label>
                <input
                  type="text"
                  value={siteConfig.footerCopyright}
                  onChange={(e) => patch({ footerCopyright: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Discreet Billing Label</label>
                <input
                  type="text"
                  value={siteConfig.footerBilling}
                  onChange={(e) => patch({ footerBilling: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div className="pt-2 border-t border-white/10 space-y-2.5">
                <p className={LABEL_CLS}>Contact &amp; Payment Numbers</p>
                <input
                  type="email"
                  value={siteConfig.contactEmail}
                  onChange={(e) => patch({ contactEmail: e.target.value })}
                  placeholder="Contact email"
                  className={INPUT_CLS}
                />
                <input
                  type="text"
                  value={siteConfig.contactHours}
                  onChange={(e) => patch({ contactHours: e.target.value })}
                  placeholder="Support hours"
                  className={INPUT_CLS}
                />
                <input
                  type="text"
                  value={siteConfig.bkashNumber}
                  onChange={(e) => patch({ bkashNumber: e.target.value })}
                  placeholder="bKash Number (optional)"
                  className={INPUT_CLS}
                />
                <input
                  type="text"
                  value={siteConfig.nagadNumber}
                  onChange={(e) => patch({ nagadNumber: e.target.value })}
                  placeholder="Nagad Number (optional)"
                  className={INPUT_CLS}
                />
                <input
                  type="text"
                  value={siteConfig.rocketNumber}
                  onChange={(e) => patch({ rocketNumber: e.target.value })}
                  placeholder="Rocket Number (optional)"
                  className={INPUT_CLS}
                />
              </div>
            </div>
          )}

          {!activeBlock && activeTarget === 'ageGate' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLS}>Badge Number</label>
                  <input
                    type="text"
                    value={siteConfig.ageGateBadge}
                    onChange={(e) => patch({ ageGateBadge: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Button Text</label>
                  <input
                    type="text"
                    value={siteConfig.ageGateCta}
                    onChange={(e) => patch({ ageGateCta: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Eyebrow</label>
                <input
                  type="text"
                  value={siteConfig.ageGateEyebrow}
                  onChange={(e) => patch({ ageGateEyebrow: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Message</label>
                <textarea
                  rows={3}
                  value={siteConfig.ageGateMessage}
                  onChange={(e) => patch({ ageGateMessage: e.target.value })}
                  className="w-full p-2.5 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8]"
                />
              </div>
              <CompactMediaEditor
                slotKey="ageGateBg"
                label="Age Gate Background"
                slot={siteConfig.ageGateBg}
                allProducts={allProducts}
                onChange={(next) => onUpdateSiteConfig({ ...siteConfig, ageGateBg: next })}
                onStatus={onStatus}
              />
            </div>
          )}

          {!activeBlock && activeTarget === 'theme' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    ['accentColor', 'Accent Crimson'],
                    ['goldColor', 'Gold Highlight'],
                    ['bgColor', 'Page Background'],
                    ['textColor', 'Body Text'],
                  ] as const
                ).map(([k, lbl]) => (
                  <label key={k} className="text-[10px] font-mono uppercase tracking-wider text-[#B8AEA5] flex flex-col gap-1">
                    {lbl}
                    <input
                      type="color"
                      value={siteConfig.theme[k]}
                      onChange={(e) =>
                        patch({ theme: { ...siteConfig.theme, [k]: e.target.value } })
                      }
                      className="w-full h-9 bg-[#140D10] border border-white/15 cursor-pointer"
                    />
                  </label>
                ))}
              </div>
              <div>
                <label className={LABEL_CLS}>Heading Font</label>
                <select
                  value={siteConfig.theme.displayFont}
                  onChange={(e) =>
                    patch({ theme: { ...siteConfig.theme, displayFont: e.target.value } })
                  }
                  className={INPUT_CLS}
                >
                  {DISPLAY_FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value} className="bg-[#140D10]">
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Body Font</label>
                <select
                  value={siteConfig.theme.bodyFont}
                  onChange={(e) =>
                    patch({ theme: { ...siteConfig.theme, bodyFont: e.target.value } })
                  }
                  className={INPUT_CLS}
                >
                  {BODY_FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value} className="bg-[#140D10]">
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-[#B8AEA5] mb-1">
                  <span>Headline Scale</span>
                  <span className="font-mono text-[#D4B276]">
                    {Math.round(siteConfig.theme.headingScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.85}
                  max={1.2}
                  step={0.05}
                  value={siteConfig.theme.headingScale}
                  onChange={(e) =>
                    patch({ theme: { ...siteConfig.theme, headingScale: Number(e.target.value) } })
                  }
                  className="w-full accent-[#A8162C]"
                />
              </div>
              <button
                type="button"
                onClick={() => patch({ theme: DEFAULT_SITE_CONFIG.theme })}
                className="w-full h-9 border border-white/15 hover:border-[#FF4260] text-[11px] uppercase tracking-wider text-[#A69C93] hover:text-[#FF4260] cursor-pointer"
              >
                Reset Theme Defaults
              </button>
            </div>
          )}

          {!activeBlock && activeTarget === 'sections' && (
            <div className="space-y-2">
              {siteConfig.sectionOrder.map((secId: SectionId, idx) => {
                const meta = SECTION_META[secId];
                const vis = siteConfig.sections[secId];
                return (
                  <div
                    key={secId}
                    className="p-2.5 bg-[#140D10] border border-white/12 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectTarget(meta.editTarget)}
                      className={`text-left text-[12px] truncate cursor-pointer hover:text-[#D4B276] ${
                        vis ? 'text-[#F5EFE8]' : 'text-[#A69C93] line-through'
                      }`}
                    >
                      0{idx + 1}. {meta.label}
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => void handleMoveSection(idx, -1)}
                        className="p-1 border border-white/10 disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === siteConfig.sectionOrder.length - 1}
                        onClick={() => void handleMoveSection(idx, 1)}
                        className="p-1 border border-white/10 disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          patch({
                            sections: { ...siteConfig.sections, [secId]: !vis },
                          })
                        }
                        className="p-1 border border-white/10 cursor-pointer"
                      >
                        {vis ? (
                          <Eye className="w-3 h-3 text-[#D4B276]" />
                        ) : (
                          <EyeOff className="w-3 h-3 text-[#FF4260]" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Drawer Footer */}
        <div className="p-3 border-t border-white/12 bg-[#12080B] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTarget('add-element')}
            className="flex-1 h-9 border border-[#D4B276]/60 text-[#D4B276] hover:bg-[#D4B276] hover:text-[#050304] text-[11px] uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Element
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            className={`flex-1 h-9 text-[11px] font-medium uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              savedFlash ? 'bg-[#1F5E3B] text-white' : 'bg-[#A8162C] hover:bg-[#D6203C] text-white'
            }`}
          >
            {savedFlash ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {savedFlash ? 'Saved!' : 'Save Live'}
          </button>
        </div>
      </aside>
    </>
  );
}
