import { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ExternalLink,
  Film,
  ImagePlus,
  LayoutGrid,
  Link2,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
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
  DEFAULT_SITE_CONFIG,
  type CustomMediaSlot,
  type Product,
  type SiteConfig,
} from '../types';

type SlotKey =
  | 'heroMedia'
  | 'poolSlot1'
  | 'poolSlot2'
  | 'moodLeftSlot'
  | 'moodRightSlot'
  | 'ageGateBg';

interface SiteCustomizerTabProps {
  siteConfig: SiteConfig;
  allProducts: Product[];
  onUpdateSiteConfig: (next: SiteConfig) => Promise<void>;
  onResetSiteConfig: () => Promise<void>;
  onViewLive?: (sectionId?: string) => void;
  onStatus: (msg: string) => void;
}

interface MediaSlotEditorProps {
  slotKey: SlotKey;
  title: string;
  description: string;
  slot: CustomMediaSlot;
  allProducts: Product[];
  showCaptionFields?: boolean;
  aspectClass?: string;
  sectionAnchor?: string;
  onChange: (next: CustomMediaSlot) => Promise<void>;
  onViewLive?: (sectionId?: string) => void;
  onStatus: (msg: string) => void;
}

function MediaSlotEditor({
  slotKey,
  title,
  description,
  slot,
  allProducts,
  showCaptionFields = false,
  aspectClass = 'aspect-[3/4]',
  sectionAnchor,
  onChange,
  onViewLive,
  onStatus,
}: MediaSlotEditorProps) {
  const [urlInput, setUrlInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const triggerSavedFlash = () => {
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 2200);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/') && !isVideoFile(file)) {
      onStatus('Please drop a valid photo or video file.');
      return;
    }

    setBusy(true);
    try {
      const blobKey = `site-blob-${slotKey}`;
      if (isVideoFile(file)) {
        if (file.size > MAX_VIDEO_BYTES) {
          onStatus('Video exceeds the 1 GB maximum file size limit.');
          return;
        }
        onStatus(`Saving video (${formatBytes(file.size)}) to ${title}...`);
        if (slot.videoUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(slot.videoUrl);
        }
        const poster = await captureVideoPoster(file);
        await saveMediaBlob(blobKey, file);
        const liveUrl = URL.createObjectURL(file);
        await onChange({
          ...slot,
          mode: 'custom',
          mediaType: 'video',
          imageUrl: poster,
          videoUrl: liveUrl,
          videoBlobId: blobKey,
          videoSizeBytes: file.size,
        });
        onStatus(`Updated ${title} with video (${formatBytes(file.size)}).`);
      } else {
        // Clear any old video blob when replacing with a photo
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
        onStatus(`Updated ${title} with custom photo.`);
      }
    } catch {
      onStatus(`Could not save media to ${title}. Check browser storage space.`);
    } finally {
      setBusy(false);
    }
  };

  const handleApplyUrl = async () => {
    const clean = urlInput.trim();
    if (!clean) return;
    try {
      const parsed = new URL(clean);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        onStatus('Enter a valid http/https URL.');
        return;
      }
    } catch {
      onStatus('Invalid URL format.');
      return;
    }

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
          videoSizeBytes: undefined,
        });
        onStatus(`Set ${title} to video URL.`);
      } else {
        await onChange({
          ...slot,
          mode: 'custom',
          mediaType: 'image',
          imageUrl: clean,
          videoUrl: undefined,
          videoBlobId: undefined,
          videoSizeBytes: undefined,
        });
        onStatus(`Set ${title} to photo URL.`);
      }
      setUrlInput('');
    } finally {
      setBusy(false);
    }
  };

  const handlePickFromCatalog = async (productId: string) => {
    if (!productId) return;
    const item = allProducts.find((p) => p.id === productId);
    if (!item) return;
    if (slot.videoBlobId && slot.videoBlobId !== item.videoBlobId) {
      if (slot.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(slot.videoUrl);
      await deleteMediaBlob(slot.videoBlobId);
    }
    await onChange({
      ...slot,
      mode: 'custom',
      mediaType: item.mediaType === 'video' && item.videoUrl ? 'video' : 'image',
      imageUrl: item.image,
      videoUrl: item.mediaType === 'video' ? item.videoUrl : undefined,
      videoBlobId: item.mediaType === 'video' ? item.videoBlobId : undefined,
      videoSizeBytes: item.videoSizeBytes,
      headline: slot.headline || item.name,
    });
    onStatus(`Linked "${item.name}" to ${title}.`);
  };

  const handleResetSlot = async () => {
    if (slot.videoBlobId) {
      if (slot.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(slot.videoUrl);
      await deleteMediaBlob(slot.videoBlobId);
    }
    await onChange({
      ...DEFAULT_SITE_CONFIG[slotKey],
    });
    onStatus(`Reset ${title} to default.`);
  };

  const handleExplicitSave = async (closeAfter = false) => {
    if (urlInput.trim()) {
      await handleApplyUrl();
    } else {
      setBusy(true);
      try {
        await onChange({ ...slot });
      } finally {
        setBusy(false);
      }
    }
    triggerSavedFlash();
    onStatus(`Saved "${title}" live on your website.`);
    if (closeAfter && onViewLive) {
      onViewLive(sectionAnchor);
    }
  };

  return (
    <div className="p-4 sm:p-5 bg-[#0C0709] border border-white/12 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[13px] font-medium text-[#F5EFE8]">{title}</p>
          <p className="text-[12px] text-[#A69C93] mt-0.5">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em] border ${
              slot.mode === 'custom'
                ? 'border-[#D4B276]/60 text-[#D4B276] bg-[#D4B276]/10'
                : 'border-white/15 text-[#A69C93]'
            }`}
          >
            {slot.mode === 'custom' ? `Custom ${slot.mediaType}` : 'Default'}
          </span>
          {slot.mode === 'custom' && (
            <button
              type="button"
              onClick={() => void handleResetSlot()}
              title="Reset slot to default"
              className="p-1.5 border border-white/15 hover:border-[#FF4260] text-[#FF4260] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Live Preview Box */}
        <div className="md:col-span-4">
          <div className={`relative w-full max-w-[220px] ${aspectClass} bg-black border border-white/15 overflow-hidden`}>
            {slot.mode === 'custom' && slot.mediaType === 'video' && slot.videoUrl ? (
              <video
                src={slot.videoUrl}
                poster={slot.imageUrl}
                muted={slot.muted !== false}
                autoPlay
                loop
                playsInline
                controls
                className="w-full h-full object-cover"
              />
            ) : slot.mode === 'custom' && slot.imageUrl ? (
              <img
                src={slot.imageUrl}
                alt={title}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#140B0E]">
                <Sparkles className="w-5 h-5 text-[#D4B276] mb-1.5" />
                <span className="text-[11px] text-[#A69C93]">Using built-in default look</span>
              </div>
            )}
          </div>
          {slot.mode === 'custom' && slot.mediaType === 'video' && (
            <div className="mt-2 flex items-center justify-between max-w-[220px] text-[11px]">
              <button
                type="button"
                onClick={() => void onChange({ ...slot, muted: slot.muted === false })}
                className="inline-flex items-center gap-1.5 text-[#D4B276] hover:text-[#F5EFE8] cursor-pointer"
              >
                {slot.muted === false ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5" /> Sound On
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5" /> Muted Autoplay
                  </>
                )}
              </button>
              {slot.videoSizeBytes && (
                <span className="font-mono text-[#A69C93] tabular-nums">
                  {formatBytes(slot.videoSizeBytes)}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Upload / URL / Catalog Picker Controls */}
        <div className="md:col-span-8 space-y-3">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              void handleFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => fileRef.current?.click()}
            className={`border border-dashed p-4 text-center cursor-pointer transition-colors ${
              dragActive
                ? 'border-[#D4B276] bg-[#A8162C]/25'
                : 'border-white/20 bg-[#140D10] hover:border-[#A8162C]'
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/*,.mp4,.webm,.mov,.m4v,.mkv,.ogv"
              className="hidden"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <div className="flex items-center justify-center gap-2 text-[#D4B276] mb-1">
              <ImagePlus className="w-4 h-4" />
              <span className="text-white/25">/</span>
              <Film className="w-4 h-4 text-[#FF4260]" />
            </div>
            <p className="text-[12px] text-[#F5EFE8]">
              {busy ? 'Processing media...' : 'Drop Photo or Video (up to 1 GB) or click to choose'}
            </p>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link2 className="w-3.5 h-3.5 text-[#A69C93] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Paste photo or direct video URL (.mp4/.webm)..."
                className="w-full h-9 pl-8 pr-3 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8] focus:border-[#D4B276]"
              />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleApplyUrl()}
              className="h-9 px-4 bg-white/10 hover:bg-[#A8162C] border border-white/15 text-[11px] uppercase tracking-[0.08em] cursor-pointer shrink-0"
            >
              Set URL
            </button>
          </div>

          <select
            defaultValue=""
            onChange={(e) => {
              void handlePickFromCatalog(e.target.value);
              e.target.value = '';
            }}
            className="w-full h-9 px-3 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8] focus:border-[#D4B276]"
          >
            <option value="">Or pick an existing photo/video from your catalog...</option>
            {allProducts.map((p) => (
              <option key={p.id} value={p.id} className="bg-[#140D10]">
                {p.mediaType === 'video' ? '[VIDEO] ' : ''}{p.name} — {p.category}
              </option>
            ))}
          </select>

          {showCaptionFields && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <input
                type="text"
                value={slot.label ?? ''}
                onChange={(e) => void onChange({ ...slot, label: e.target.value })}
                placeholder="Small eyebrow label"
                className="h-9 px-3 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8] focus:border-[#D4B276]"
              />
              <input
                type="text"
                value={slot.headline ?? ''}
                onChange={(e) => void onChange({ ...slot, headline: e.target.value })}
                placeholder="Big display caption"
                className="h-9 px-3 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8] focus:border-[#D4B276]"
              />
            </div>
          )}

          {/* Explicit Save & Apply / View Live action bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-white/10">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#D4B276]">
              <Check className="w-3.5 h-3.5" />
              {savedFlash
                ? 'Saved & updated live!'
                : slot.mode === 'custom'
                  ? 'Auto-saved in browser vault'
                  : 'Ready — drop photo/video or click Save'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleExplicitSave(false)}
                className={`inline-flex items-center gap-1.5 h-9 px-4 text-[11px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer disabled:opacity-50 ${
                  savedFlash
                    ? 'bg-[#1F5E3B] border border-[#3FA66C] text-white'
                    : 'bg-[#A8162C] hover:bg-[#D6203C] text-white'
                }`}
              >
                {savedFlash ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Saved!
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" /> Save &amp; Apply
                  </>
                )}
              </button>
              {onViewLive && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleExplicitSave(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 border border-[#D4B276]/60 hover:bg-[#D4B276] hover:text-[#050304] text-[#D4B276] text-[11px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> View Live
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SiteCustomizerTab({
  siteConfig,
  allProducts,
  onUpdateSiteConfig,
  onResetSiteConfig,
  onViewLive,
  onStatus,
}: SiteCustomizerTabProps) {
  const [openPanel, setOpenPanel] = useState<string>('hero');
  const [marqueeDraft, setMarqueeDraft] = useState(siteConfig.marqueeItems.join('\n'));
  const [savingAll, setSavingAll] = useState(false);
  const [savedAllFlash, setSavedAllFlash] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const panelSectionAnchor: Record<string, string | undefined> = {
    hero: 'top',
    brand: 'top',
    pool: 'after-dark',
    mood: 'mood',
    vault: 'vault',
    visibility: 'top',
  };

  const patch = (partial: Partial<SiteConfig>) => {
    void onUpdateSiteConfig({ ...siteConfig, ...partial });
  };

  const handleSaveAll = async (viewLiveAfter = false) => {
    setSavingAll(true);
    try {
      const lines = marqueeDraft
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const next: SiteConfig = {
        ...siteConfig,
        marqueeItems: lines.length > 0 ? lines : siteConfig.marqueeItems,
      };
      await onUpdateSiteConfig(next);
      setSavedAllFlash(true);
      onStatus('All changes saved live to your website.');
      window.setTimeout(() => setSavedAllFlash(false), 2400);
      if (viewLiveAfter && onViewLive) {
        onViewLive(panelSectionAnchor[openPanel]);
      }
    } finally {
      setSavingAll(false);
    }
  };

  const handleUploadLogo = async (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const dataUrl = await fileToOptimizedDataUrl(file, 512, 0.9);
    await onUpdateSiteConfig({ ...siteConfig, customLogoUrl: dataUrl });
    onStatus('Updated custom brand logo emblem.');
  };

  const toggle = (key: string) =>
    setOpenPanel((prev) => (prev === key ? '' : key));

  const sectionHeaders: { id: string; title: string; subtitle: string }[] = [
    {
      id: 'hero',
      title: 'Hero Featured Photo / Video & Headlines',
      subtitle: 'Change the exact right-hand Hero frame to ANY Photo or Video (up to 1 GB) plus main headlines & buttons',
    },
    {
      id: 'brand',
      title: 'Brand Identity, Custom Logo & Top Bar',
      subtitle: 'Edit site name, script accent, tagline, upload custom logo icon, or change announcement strip',
    },
    {
      id: 'pool',
      title: 'Midnight Pool Widescreen Slots (2 Video/Photo Banners)',
      subtitle: 'Drop custom widescreen videos or photos for Scene 01 and Scene 02',
    },
    {
      id: 'mood',
      title: 'Behind Closed Doors (Intimates Banner & Portraits)',
      subtitle: 'Customize left/right portrait slots, headlines, and button text',
    },
    {
      id: 'vault',
      title: 'Private Vault & 18+ Age Gate',
      subtitle: 'Change Vault titles and set a custom photo or looping video background on the 18+ Age Gate',
    },
    {
      id: 'visibility',
      title: 'Show / Hide Website Sections & Footer',
      subtitle: 'Turn any section on or off instantly and edit marquee strip & footer copy',
    },
  ];

  const inputCls =
    'w-full h-10 px-3 bg-[#140D10] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#D4B276]';
  const labelCls = 'block text-[11px] uppercase tracking-[0.08em] text-[#C6BCB3] mb-1.5';

  return (
    <div className="space-y-4">
      {/* Top action banner */}
      <div className="p-4 sm:p-5 bg-[#100A0C] border border-[#A8162C]/45 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <LayoutGrid className="w-5 h-5 text-[#D4B276] mt-0.5 shrink-0" />
          <div>
            <h2 className="font-display text-xl sm:text-2xl text-[#F5EFE8]">
              Full Website Customizer
            </h2>
            <p className="text-[12px] text-[#A69C93] mt-0.5">
              Every change saves automatically to your browser vault and updates the live site immediately — photos &amp; videos up to 1 GB supported in every slot.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={savingAll}
            onClick={() => void handleSaveAll(false)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer disabled:opacity-50 ${
              savedAllFlash
                ? 'bg-[#1F5E3B] border border-[#3FA66C] text-white'
                : 'bg-[#A8162C] hover:bg-[#D6203C] text-white'
            }`}
          >
            {savedAllFlash ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {savingAll ? 'Saving...' : savedAllFlash ? 'Saved!' : 'Save Changes'}
          </button>
          {onViewLive && (
            <button
              type="button"
              disabled={savingAll}
              onClick={() => void handleSaveAll(true)}
              className="inline-flex items-center gap-2 px-4 py-2 border border-[#D4B276]/70 bg-[#D4B276]/10 hover:bg-[#D4B276] hover:text-[#050304] text-[11px] font-medium uppercase tracking-[0.08em] text-[#D4B276] transition-colors cursor-pointer disabled:opacity-50"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Save &amp; View Live
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              void onResetSiteConfig().then(() => {
                setMarqueeDraft(DEFAULT_SITE_CONFIG.marqueeItems.join('\n'));
                onStatus('Restored entire site to factory defaults.');
              });
            }}
            className="inline-flex items-center gap-2 px-4 py-2 border border-white/20 hover:border-[#FF4260] text-[11px] uppercase tracking-[0.08em] text-[#C6BCB3] hover:text-[#FF4260] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Defaults
          </button>
        </div>
      </div>

      {/* Accordion Customizer Sections */}
      {sectionHeaders.map((sec) => {
        const isOpen = openPanel === sec.id;
        return (
          <div key={sec.id} className="border border-white/12 bg-[#100A0C]">
            <button
              type="button"
              onClick={() => toggle(sec.id)}
              className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div>
                <p className="font-display text-[20px] text-[#F5EFE8]">{sec.title}</p>
                <p className="text-[12px] text-[#A69C93] mt-0.5">{sec.subtitle}</p>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-[#D4B276] shrink-0 transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isOpen && (
              <div className="px-5 pb-6 pt-3 border-t border-white/10 space-y-5">
                {/* HERO */}
                {sec.id === 'hero' && (
                  <>
                    <MediaSlotEditor
                      slotKey="heroMedia"
                      title="Hero Right Featured Frame (Video or Photo)"
                      description="Replaces the big portrait on the right side of the Hero header. Drop a video (up to 1 GB) or photo, paste a URL, or pick from your catalog."
                      slot={siteConfig.heroMedia}
                      allProducts={allProducts}
                      showCaptionFields
                      sectionAnchor="top"
                      onChange={(next) =>
                        onUpdateSiteConfig({ ...siteConfig, heroMedia: next })
                      }
                      onViewLive={onViewLive}
                      onStatus={onStatus}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div className="sm:col-span-2 lg:col-span-3">
                        <label className={labelCls}>Eyebrow Text</label>
                        <input
                          type="text"
                          value={siteConfig.heroEyebrow}
                          onChange={(e) => patch({ heroEyebrow: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Headline Start</label>
                        <input
                          type="text"
                          value={siteConfig.heroTitlePrefix}
                          onChange={(e) => patch({ heroTitlePrefix: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Headline Crimson Italic</label>
                        <input
                          type="text"
                          value={siteConfig.heroTitleAccent}
                          onChange={(e) => patch({ heroTitleAccent: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Headline End</label>
                        <input
                          type="text"
                          value={siteConfig.heroTitleSuffix}
                          onChange={(e) => patch({ heroTitleSuffix: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3">
                        <label className={labelCls}>Subtitle Copy (follows product count)</label>
                        <textarea
                          rows={2}
                          value={siteConfig.heroSubtitle}
                          onChange={(e) => patch({ heroSubtitle: e.target.value })}
                          className="w-full p-3 bg-[#140D10] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#D4B276]"
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Primary Button Label</label>
                        <input
                          type="text"
                          value={siteConfig.heroPrimaryCta}
                          onChange={(e) => patch({ heroPrimaryCta: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Reel Button Label</label>
                        <input
                          type="text"
                          value={siteConfig.heroReelCta}
                          onChange={(e) => patch({ heroReelCta: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* BRAND & TOP BAR */}
                {sec.id === 'brand' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-4 p-4 bg-[#0C0709] border border-white/10">
                      <img
                        src={siteConfig.customLogoUrl || '/logo-mark.png?v=3'}
                        alt="Current brand logo"
                        className="w-14 h-14 object-contain shrink-0"
                      />
                      <div className="flex-1 min-w-[200px]">
                        <p className="text-[13px] text-[#F5EFE8] font-medium">Custom Brand Logo Emblem</p>
                        <p className="text-[12px] text-[#A69C93]">Upload any PNG, JPG, SVG, or WEBP to replace the header/footer circular logo.</p>
                      </div>
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          void handleUploadLogo(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="px-4 py-2 bg-[#A8162C] hover:bg-[#D6203C] text-[12px] uppercase tracking-[0.08em] cursor-pointer"
                      >
                        Upload Logo
                      </button>
                      {siteConfig.customLogoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            patch({ customLogoUrl: undefined });
                            onStatus('Restored default silhouette logo.');
                          }}
                          className="px-3 py-2 border border-white/20 text-[12px] text-[#A69C93] hover:text-[#F5EFE8] cursor-pointer"
                        >
                          Reset Logo
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className={labelCls}>Brand Primary (Uppercase)</label>
                        <input
                          type="text"
                          value={siteConfig.brandNamePrimary}
                          onChange={(e) => patch({ brandNamePrimary: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Brand Script Accent</label>
                        <input
                          type="text"
                          value={siteConfig.brandNameScript}
                          onChange={(e) => patch({ brandNameScript: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Logo Sub-Tagline</label>
                        <input
                          type="text"
                          value={siteConfig.brandTagline}
                          onChange={(e) => patch({ brandTagline: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-white/10">
                      <label className="flex items-center gap-2.5 text-[13px] text-[#F5EFE8] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={siteConfig.showAnnouncement}
                          onChange={(e) => patch({ showAnnouncement: e.target.checked })}
                          className="w-4 h-4 accent-[#A8162C]"
                        />
                        <span>Show Top Crimson Announcement Bar</span>
                      </label>
                      <input
                        type="text"
                        value={siteConfig.announcementText}
                        onChange={(e) => patch({ announcementText: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                )}

                {/* MIDNIGHT POOL SLOTS */}
                {sec.id === 'pool' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className={labelCls}>Title Start</label>
                        <input
                          type="text"
                          value={siteConfig.poolTitlePrefix}
                          onChange={(e) => patch({ poolTitlePrefix: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Crimson Italic Word</label>
                        <input
                          type="text"
                          value={siteConfig.poolTitleAccent}
                          onChange={(e) => patch({ poolTitleAccent: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Title End</label>
                        <input
                          type="text"
                          value={siteConfig.poolTitleSuffix}
                          onChange={(e) => patch({ poolTitleSuffix: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <MediaSlotEditor
                      slotKey="poolSlot1"
                      title="Widescreen Film Slot 01 (Left)"
                      description="Accepts any widescreen photo or looping video up to 1 GB."
                      slot={siteConfig.poolSlot1}
                      allProducts={allProducts}
                      showCaptionFields
                      aspectClass="aspect-[16/9]"
                      sectionAnchor="after-dark"
                      onChange={(next) =>
                        onUpdateSiteConfig({ ...siteConfig, poolSlot1: next })
                      }
                      onViewLive={onViewLive}
                      onStatus={onStatus}
                    />
                    <MediaSlotEditor
                      slotKey="poolSlot2"
                      title="Widescreen Film Slot 02 (Right)"
                      description="Accepts any widescreen photo or looping video up to 1 GB."
                      slot={siteConfig.poolSlot2}
                      allProducts={allProducts}
                      showCaptionFields
                      aspectClass="aspect-[16/9]"
                      sectionAnchor="after-dark"
                      onChange={(next) =>
                        onUpdateSiteConfig({ ...siteConfig, poolSlot2: next })
                      }
                      onViewLive={onViewLive}
                      onStatus={onStatus}
                    />
                  </div>
                )}

                {/* MOOD BANNER */}
                {sec.id === 'mood' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className={labelCls}>Title Start</label>
                        <input
                          type="text"
                          value={siteConfig.moodTitlePrefix}
                          onChange={(e) => patch({ moodTitlePrefix: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Crimson Italic</label>
                        <input
                          type="text"
                          value={siteConfig.moodTitleAccent}
                          onChange={(e) => patch({ moodTitleAccent: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Title End</label>
                        <input
                          type="text"
                          value={siteConfig.moodTitleSuffix}
                          onChange={(e) => patch({ moodTitleSuffix: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Subtitle</label>
                        <input
                          type="text"
                          value={siteConfig.moodSubtitle}
                          onChange={(e) => patch({ moodSubtitle: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Button Text</label>
                        <input
                          type="text"
                          value={siteConfig.moodCta}
                          onChange={(e) => patch({ moodCta: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <MediaSlotEditor
                      slotKey="moodLeftSlot"
                      title="Left Portrait Slot (Photo or Video)"
                      description="Portrait frame on the left of Behind Closed Doors."
                      slot={siteConfig.moodLeftSlot}
                      allProducts={allProducts}
                      sectionAnchor="mood"
                      onChange={(next) =>
                        onUpdateSiteConfig({ ...siteConfig, moodLeftSlot: next })
                      }
                      onViewLive={onViewLive}
                      onStatus={onStatus}
                    />
                    <MediaSlotEditor
                      slotKey="moodRightSlot"
                      title="Right Portrait Slot (Photo or Video)"
                      description="Portrait frame on the right of Behind Closed Doors."
                      slot={siteConfig.moodRightSlot}
                      allProducts={allProducts}
                      sectionAnchor="mood"
                      onChange={(next) =>
                        onUpdateSiteConfig({ ...siteConfig, moodRightSlot: next })
                      }
                      onViewLive={onViewLive}
                      onStatus={onStatus}
                    />
                  </div>
                )}

                {/* VAULT & AGE GATE */}
                {sec.id === 'vault' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className={labelCls}>Vault Title Start</label>
                        <input
                          type="text"
                          value={siteConfig.vaultTitlePrefix}
                          onChange={(e) => patch({ vaultTitlePrefix: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Vault Crimson Italic</label>
                        <input
                          type="text"
                          value={siteConfig.vaultTitleAccent}
                          onChange={(e) => patch({ vaultTitleAccent: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Vault Title End</label>
                        <input
                          type="text"
                          value={siteConfig.vaultTitleSuffix}
                          onChange={(e) => patch({ vaultTitleSuffix: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                      <div>
                        <label className={labelCls}>Age Gate Eyebrow</label>
                        <input
                          type="text"
                          value={siteConfig.ageGateEyebrow}
                          onChange={(e) => patch({ ageGateEyebrow: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Age Gate Enter Button</label>
                        <input
                          type="text"
                          value={siteConfig.ageGateCta}
                          onChange={(e) => patch({ ageGateCta: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Age Gate Message</label>
                        <textarea
                          rows={2}
                          value={siteConfig.ageGateMessage}
                          onChange={(e) => patch({ ageGateMessage: e.target.value })}
                          className="w-full p-3 bg-[#140D10] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#D4B276]"
                        />
                      </div>
                    </div>
                    <MediaSlotEditor
                      slotKey="ageGateBg"
                      title="18+ Age Gate Full-Screen Background (Photo or Video)"
                      description="Use any moody photo or looping video (up to 1 GB) behind the 18+ lock card."
                      slot={siteConfig.ageGateBg}
                      allProducts={allProducts}
                      aspectClass="aspect-[16/9]"
                      onChange={(next) =>
                        onUpdateSiteConfig({ ...siteConfig, ageGateBg: next })
                      }
                      onViewLive={onViewLive}
                      onStatus={onStatus}
                    />
                  </div>
                )}

                {/* VISIBILITY & FOOTER */}
                {sec.id === 'visibility' && (
                  <div className="space-y-5">
                    <div>
                      <p className={labelCls}>Show or Hide Homepage Sections</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {(
                          [
                            ['vault', 'Private Vault'],
                            ['collection', 'Product Catalog'],
                            ['midnightPool', 'Midnight Pool Films'],
                            ['moodBanner', 'Behind Closed Doors'],
                            ['lookbook', 'After-Hours Lookbook'],
                            ['runwayStrip', 'Midnight Runway Strip'],
                          ] as const
                        ).map(([key, label]) => (
                          <label
                            key={key}
                            className="flex items-center gap-2.5 p-3 bg-[#0C0709] border border-white/12 text-[13px] text-[#F5EFE8] cursor-pointer hover:border-[#D4B276]/50"
                          >
                            <input
                              type="checkbox"
                              checked={siteConfig.sections[key]}
                              onChange={(e) =>
                                patch({
                                  sections: {
                                    ...siteConfig.sections,
                                    [key]: e.target.checked,
                                  },
                                })
                              }
                              className="w-4 h-4 accent-[#A8162C]"
                            />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Hero Marquee Strip Phrases (one per line)</label>
                      <textarea
                        rows={4}
                        value={marqueeDraft}
                        onChange={(e) => {
                          setMarqueeDraft(e.target.value);
                          const lines = e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean);
                          if (lines.length > 0) patch({ marqueeItems: lines });
                        }}
                        className="w-full p-3 bg-[#140D10] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#D4B276]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Footer Bio</label>
                        <input
                          type="text"
                          value={siteConfig.footerBio}
                          onChange={(e) => patch({ footerBio: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Footer Copyright Line</label>
                        <input
                          type="text"
                          value={siteConfig.footerCopyright}
                          onChange={(e) => patch({ footerCopyright: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Discreet Billing Label</label>
                        <input
                          type="text"
                          value={siteConfig.footerBilling}
                          onChange={(e) => patch({ footerBilling: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Collection Eyebrow</label>
                        <input
                          type="text"
                          value={siteConfig.collectionEyebrow}
                          onChange={(e) => patch({ collectionEyebrow: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Collection Main Title</label>
                        <input
                          type="text"
                          value={siteConfig.collectionTitle}
                          onChange={(e) => patch({ collectionTitle: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 space-y-3">
                      <p className={labelCls}>Contact &amp; Payment Numbers (Shown in Checkout, Footer &amp; Contact)</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Contact Email</label>
                          <input
                            type="email"
                            value={siteConfig.contactEmail}
                            onChange={(e) => patch({ contactEmail: e.target.value })}
                            placeholder="ahammedratul77@gmail.com"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Support Hours</label>
                          <input
                            type="text"
                            value={siteConfig.contactHours}
                            onChange={(e) => patch({ contactHours: e.target.value })}
                            placeholder="Mon–Sun · 10:00 AM – 10:00 PM"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>bKash Number</label>
                          <input
                            type="text"
                            value={siteConfig.bkashNumber}
                            onChange={(e) => patch({ bkashNumber: e.target.value })}
                            placeholder="01XXXXXXXXX"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Nagad Number</label>
                          <input
                            type="text"
                            value={siteConfig.nagadNumber}
                            onChange={(e) => patch({ nagadNumber: e.target.value })}
                            placeholder="01XXXXXXXXX"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Rocket Number</label>
                          <input
                            type="text"
                            value={siteConfig.rocketNumber}
                            onChange={(e) => patch({ rocketNumber: e.target.value })}
                            placeholder="01XXXXXXXXX"
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Sticky Bottom Save & View Live Bar */}
      <div className="sticky bottom-0 z-20 -mx-4 sm:-mx-6 lg:-mx-10 px-4 sm:px-6 lg:px-10 py-3.5 bg-[#090507]/95 backdrop-blur-md border-t border-[#A8162C]/50 shadow-[0_-10px_30px_rgba(0,0,0,0.65)]">
        <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[12px] text-[#C6BCB3]">
            <Check className="w-4 h-4 text-[#D4B276] shrink-0" />
            <span>
              {savedAllFlash
                ? 'All changes saved live on your website!'
                : 'Changes are stored live in your browser vault. Click Save to confirm or View Live to preview.'}
            </span>
          </div>
          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              disabled={savingAll}
              onClick={() => void handleSaveAll(false)}
              className={`inline-flex items-center gap-2 h-10 px-5 text-[12px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer disabled:opacity-50 ${
                savedAllFlash
                  ? 'bg-[#1F5E3B] border border-[#3FA66C] text-white'
                  : 'bg-[#A8162C] hover:bg-[#D6203C] text-white'
              }`}
            >
              {savedAllFlash ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {savingAll ? 'Saving...' : savedAllFlash ? 'Saved!' : 'Save Changes'}
            </button>
            {onViewLive && (
              <button
                type="button"
                disabled={savingAll}
                onClick={() => void handleSaveAll(true)}
                className="inline-flex items-center gap-2 h-10 px-5 border border-[#D4B276] bg-[#D4B276]/15 hover:bg-[#D4B276] hover:text-[#050304] text-[#D4B276] text-[12px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer disabled:opacity-50"
              >
                <ExternalLink className="w-4 h-4" />
                Save &amp; View Live Site
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
