import { useRef, useState } from 'react';
import {
  Copy,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  Link2,
  Plus,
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
import { BLOCK_POSITION_OPTIONS } from './blockHelpers';
import type { BlockMediaItem, CustomBlock, Product } from '../types';

interface BlockInspectorFormProps {
  block: CustomBlock;
  allProducts: Product[];
  onChange: (next: CustomBlock) => Promise<void>;
  onDuplicate: () => void;
  onDelete: () => void;
  onStatus: (msg: string) => void;
}

const INPUT_CLS =
  'w-full h-9 px-3 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8] focus:border-[#D4B276]';
const LABEL_CLS = 'block text-[10px] font-mono uppercase tracking-[0.12em] text-[#B8AEA5] mb-1';

export function BlockInspectorForm({
  block,
  allProducts,
  onChange,
  onDuplicate,
  onDelete,
  onStatus,
}: BlockInspectorFormProps) {
  const [urlInput, setUrlInput] = useState('');
  const [busy, setBusy] = useState(false);
  const mediaFileRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);

  const patch = (partial: Partial<CustomBlock>) => {
    void onChange({ ...block, ...partial });
  };

  const handleSingleMediaFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/') && !isVideoFile(file)) {
      onStatus('Drop a valid photo or video file.');
      return;
    }
    setBusy(true);
    try {
      const old = block.media;
      const blobKey = `block-blob-${block.id}-main`;
      if (isVideoFile(file)) {
        if (file.size > MAX_VIDEO_BYTES) {
          onStatus('Video exceeds the 1 GB maximum file size limit.');
          return;
        }
        if (old?.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(old.videoUrl);
        const poster = await captureVideoPoster(file);
        await saveMediaBlob(blobKey, file);
        const liveUrl = URL.createObjectURL(file);
        await onChange({
          ...block,
          media: {
            id: old?.id || `${block.id}-m1`,
            mediaType: 'video',
            imageUrl: poster,
            videoUrl: liveUrl,
            videoBlobId: blobKey,
            videoSizeBytes: file.size,
            muted: old?.muted !== false,
          },
        });
        onStatus(`Added video (${formatBytes(file.size)}) to block.`);
      } else {
        if (old?.videoBlobId) {
          if (old.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(old.videoUrl);
          await deleteMediaBlob(old.videoBlobId);
        }
        const dataUrl = await fileToOptimizedDataUrl(file, 1600, 0.88);
        await onChange({
          ...block,
          media: {
            id: old?.id || `${block.id}-m1`,
            mediaType: 'image',
            imageUrl: dataUrl,
          },
        });
        onStatus('Updated block photo.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSingleMediaUrl = async () => {
    const clean = urlInput.trim();
    if (!clean) return;
    setBusy(true);
    try {
      const old = block.media;
      if (old?.videoBlobId) {
        if (old.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(old.videoUrl);
        await deleteMediaBlob(old.videoBlobId);
      }
      if (isVideoUrl(clean)) {
        const poster = await captureVideoPoster(clean);
        await onChange({
          ...block,
          media: {
            id: old?.id || `${block.id}-m1`,
            mediaType: 'video',
            imageUrl: poster,
            videoUrl: clean,
            muted: true,
          },
        });
        onStatus('Linked video URL to block.');
      } else {
        await onChange({
          ...block,
          media: {
            id: old?.id || `${block.id}-m1`,
            mediaType: 'image',
            imageUrl: clean,
          },
        });
        onStatus('Linked photo URL to block.');
      }
      setUrlInput('');
    } finally {
      setBusy(false);
    }
  };

  const handleGalleryFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setBusy(true);
    try {
      const added: BlockMediaItem[] = [];
      for (const file of Array.from(fileList)) {
        if (!file.type.startsWith('image/') && !isVideoFile(file)) continue;
        const itemId = `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        if (isVideoFile(file)) {
          if (file.size > MAX_VIDEO_BYTES) continue;
          const blobKey = `block-blob-${block.id}-${itemId}`;
          const poster = await captureVideoPoster(file);
          await saveMediaBlob(blobKey, file);
          added.push({
            id: itemId,
            mediaType: 'video',
            imageUrl: poster,
            videoUrl: URL.createObjectURL(file),
            videoBlobId: blobKey,
            videoSizeBytes: file.size,
            caption: '',
            muted: true,
          });
        } else {
          const dataUrl = await fileToOptimizedDataUrl(file, 1200, 0.85);
          added.push({
            id: itemId,
            mediaType: 'image',
            imageUrl: dataUrl,
            caption: '',
          });
        }
      }
      if (added.length > 0) {
        await onChange({ ...block, gallery: [...(block.gallery ?? []), ...added] });
        onStatus(`Added ${added.length} item${added.length > 1 ? 's' : ''} to gallery.`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveGalleryItem = async (item: BlockMediaItem) => {
    if (item.videoBlobId) {
      if (item.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(item.videoUrl);
      await deleteMediaBlob(item.videoBlobId);
    }
    await onChange({
      ...block,
      gallery: (block.gallery ?? []).filter((g) => g.id !== item.id),
    });
  };

  const supportsMedia = block.type === 'hero-media' || block.type === 'split';
  const supportsButtons =
    block.type === 'heading' ||
    block.type === 'hero-media' ||
    block.type === 'split' ||
    block.type === 'button-cta';

  return (
    <div className="space-y-4">
      {/* Top Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
        <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.14em] bg-[#A8162C]/25 border border-[#D4B276]/40 text-[#D4B276]">
          {block.type} Block
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => patch({ enabled: !block.enabled })}
            className="inline-flex items-center gap-1 px-2.5 h-8 border border-white/15 hover:border-[#D4B276] text-[11px] text-[#F5EFE8] cursor-pointer"
          >
            {block.enabled ? <Eye className="w-3.5 h-3.5 text-[#D4B276]" /> : <EyeOff className="w-3.5 h-3.5 text-[#FF4260]" />}
            {block.enabled ? 'Visible' : 'Hidden'}
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            title="Duplicate block"
            className="p-2 border border-white/15 hover:border-[#D4B276] text-[#D4B276] cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="Delete block"
            className="p-2 border border-white/15 hover:border-[#FF4260] text-[#FF4260] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Placement */}
      <div>
        <label className={LABEL_CLS}>Position on Page</label>
        <select
          value={block.position}
          onChange={(e) => patch({ position: e.target.value as CustomBlock['position'] })}
          className={INPUT_CLS}
        >
          {BLOCK_POSITION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-[#140D10]">
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Text Fields */}
      {block.type !== 'spacer' && block.type !== 'announcement' && (
        <div>
          <label className={LABEL_CLS}>Small Eyebrow Label</label>
          <input
            type="text"
            value={block.eyebrow ?? ''}
            onChange={(e) => patch({ eyebrow: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
      )}

      <div>
        <label className={LABEL_CLS}>
          {block.type === 'announcement'
            ? 'Scrolling Banner Text'
            : block.type === 'spacer'
              ? 'Center Divider Label (optional)'
              : 'Main Headline'}
        </label>
        <input
          type="text"
          value={block.title ?? ''}
          onChange={(e) => patch({ title: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      {(block.type === 'heading' || block.type === 'hero-media' || block.type === 'split') && (
        <div>
          <label className={LABEL_CLS}>Italic Highlight Word</label>
          <input
            type="text"
            value={block.accentWord ?? ''}
            onChange={(e) => patch({ accentWord: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
      )}

      {block.type !== 'spacer' && block.type !== 'announcement' && block.type !== 'gallery' && block.type !== 'faq' && (
        <div>
          <label className={LABEL_CLS}>Subtitle / Body Text</label>
          <textarea
            rows={3}
            value={block.subtitle ?? ''}
            onChange={(e) => patch({ subtitle: e.target.value })}
            className="w-full p-2.5 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8] focus:border-[#D4B276]"
          />
        </div>
      )}

      {/* Single Media Upload (Hero Banner / Split Block) */}
      {supportsMedia && (
        <div className="p-3 bg-[#0C0709] border border-white/12 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className={LABEL_CLS}>Photo or Video (up to 1 GB)</span>
            {block.media?.mediaType === 'video' && (
              <button
                type="button"
                onClick={() =>
                  block.media &&
                  patch({ media: { ...block.media, muted: block.media.muted === false } })
                }
                className="inline-flex items-center gap-1 text-[10px] text-[#D4B276] cursor-pointer"
              >
                {block.media.muted === false ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                {block.media.muted === false ? 'Sound On' : 'Muted'}
              </button>
            )}
          </div>
          {block.media?.mediaType === 'video' && block.media.videoUrl ? (
            <video
              src={block.media.videoUrl}
              poster={block.media.imageUrl}
              muted
              autoPlay
              loop
              playsInline
              controls
              className="w-full aspect-video object-cover bg-black border border-white/10"
            />
          ) : block.media?.imageUrl ? (
            <img
              src={block.media.imageUrl}
              alt="Block preview"
              className="w-full aspect-video object-cover object-top border border-white/10"
            />
          ) : null}

          <button
            type="button"
            disabled={busy}
            onClick={() => mediaFileRef.current?.click()}
            className="w-full h-9 border border-dashed border-white/25 hover:border-[#D4B276] bg-[#140D10] inline-flex items-center justify-center gap-2 text-[11px] text-[#F5EFE8] cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5 text-[#D4B276]" />
            <Film className="w-3.5 h-3.5 text-[#FF4260]" />
            {busy ? 'Processing...' : 'Upload Photo or Video (up to 1 GB)'}
          </button>
          <input
            ref={mediaFileRef}
            type="file"
            accept="image/*,video/*,.mp4,.webm,.mov,.m4v,.mkv"
            className="hidden"
            onChange={(e) => {
              void handleSingleMediaFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <div className="flex gap-1.5">
            <div className="relative flex-1">
              <Link2 className="w-3 h-3 text-[#A69C93] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Paste photo or .mp4 URL..."
                className="w-full h-8 pl-7 pr-2 bg-[#140D10] border border-white/15 text-[11px] text-[#F5EFE8]"
              />
            </div>
            <button
              type="button"
              onClick={() => void handleSingleMediaUrl()}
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
                patch({
                  media: {
                    id: block.media?.id || `${block.id}-m1`,
                    mediaType: p.mediaType === 'video' && p.videoUrl ? 'video' : 'image',
                    imageUrl: p.image,
                    videoUrl: p.mediaType === 'video' ? p.videoUrl : undefined,
                    videoBlobId: p.mediaType === 'video' ? p.videoBlobId : undefined,
                    muted: true,
                  },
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

          {block.type === 'split' && (
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              {(['left', 'right'] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => patch({ imagePosition: side })}
                  className={`h-8 text-[10px] uppercase tracking-wider border cursor-pointer ${
                    (block.imagePosition ?? 'left') === side
                      ? 'border-[#D4B276] bg-[#D4B276]/15 text-[#D4B276]'
                      : 'border-white/15 text-[#A69C93]'
                  }`}
                >
                  Media {side}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Multi-Item Gallery Controls */}
      {block.type === 'gallery' && (
        <div className="p-3 bg-[#0C0709] border border-white/12 space-y-3">
          <div className="grid grid-cols-3 gap-1.5">
            {([2, 3, 4] as const).map((cols) => (
              <button
                key={cols}
                type="button"
                onClick={() => patch({ columns: cols })}
                className={`h-8 text-[10px] uppercase tracking-wider border cursor-pointer ${
                  (block.columns ?? 3) === cols
                    ? 'border-[#D4B276] bg-[#D4B276]/15 text-[#D4B276]'
                    : 'border-white/15 text-[#A69C93]'
                }`}
              >
                {cols} Cols
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => galleryFileRef.current?.click()}
            className="w-full h-9 bg-[#A8162C] hover:bg-[#D6203C] text-white text-[11px] uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {busy ? 'Adding...' : 'Add Photos / Videos'}
          </button>
          <input
            ref={galleryFileRef}
            type="file"
            multiple
            accept="image/*,video/*,.mp4,.webm,.mov,.m4v,.mkv"
            className="hidden"
            onChange={(e) => {
              void handleGalleryFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <div className="grid grid-cols-2 gap-2">
            {(block.gallery ?? []).map((item) => (
              <div key={item.id} className="relative border border-white/15 bg-black overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt=""
                  className="w-full aspect-[3/4] object-cover object-top"
                />
                <button
                  type="button"
                  onClick={() => void handleRemoveGalleryItem(item)}
                  className="absolute top-1 right-1 p-1 bg-black/80 text-[#FF4260] hover:bg-[#A8162C] hover:text-white cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
                <input
                  type="text"
                  value={item.caption ?? ''}
                  onChange={(e) =>
                    patch({
                      gallery: (block.gallery ?? []).map((g) =>
                        g.id === item.id ? { ...g, caption: e.target.value } : g
                      ),
                    })
                  }
                  placeholder="Caption..."
                  className="w-full h-7 px-2 bg-[#140D10] text-[10px] text-[#F5EFE8] border-t border-white/10"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQ Items Editor */}
      {block.type === 'faq' && (
        <div className="space-y-2.5">
          {(block.faqItems ?? []).map((q) => (
            <div key={q.id} className="p-2.5 bg-[#0C0709] border border-white/12 space-y-2">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={q.question}
                  onChange={(e) =>
                    patch({
                      faqItems: (block.faqItems ?? []).map((x) =>
                        x.id === q.id ? { ...x, question: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="Question"
                  className={`${INPUT_CLS} flex-1`}
                />
                <button
                  type="button"
                  onClick={() =>
                    patch({ faqItems: (block.faqItems ?? []).filter((x) => x.id !== q.id) })
                  }
                  className="p-2 border border-white/15 text-[#FF4260] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={q.answer}
                onChange={(e) =>
                  patch({
                    faqItems: (block.faqItems ?? []).map((x) =>
                      x.id === q.id ? { ...x, answer: e.target.value } : x
                    ),
                  })
                }
                placeholder="Answer"
                className="w-full p-2 bg-[#140D10] border border-white/15 text-[11px] text-[#F5EFE8]"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              patch({
                faqItems: [
                  ...(block.faqItems ?? []),
                  { id: `q-${Date.now()}`, question: 'New Question?', answer: 'Write your answer here.' },
                ],
              })
            }
            className="w-full h-9 border border-dashed border-[#D4B276]/60 text-[#D4B276] text-[11px] uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add FAQ Question
          </button>
        </div>
      )}

      {/* Buttons */}
      {supportsButtons && (
        <div className="grid grid-cols-1 gap-2.5 pt-2 border-t border-white/10">
          <div>
            <label className={LABEL_CLS}>Button Label</label>
            <input
              type="text"
              value={block.buttonLabel ?? ''}
              onChange={(e) => patch({ buttonLabel: e.target.value })}
              placeholder="Leave blank to hide"
              className={INPUT_CLS}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={LABEL_CLS}>Button Action</label>
              <select
                value={block.buttonAction ?? 'scroll-collection'}
                onChange={(e) =>
                  patch({ buttonAction: e.target.value as CustomBlock['buttonAction'] })
                }
                className={INPUT_CLS}
              >
                <option value="scroll-collection" className="bg-[#140D10]">Scroll to Catalog</option>
                <option value="scroll-vault" className="bg-[#140D10]">Scroll to Vault</option>
                <option value="open-reel" className="bg-[#140D10]">Open After-Dark Reel</option>
                <option value="url" className="bg-[#140D10]">Open Link URL</option>
              </select>
            </div>
            {block.buttonAction === 'url' && (
              <div>
                <label className={LABEL_CLS}>Target URL</label>
                <input
                  type="url"
                  value={block.buttonUrl ?? ''}
                  onChange={(e) => patch({ buttonUrl: e.target.value })}
                  placeholder="https://..."
                  className={INPUT_CLS}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Styling Controls */}
      <div className="pt-2 border-t border-white/10 space-y-2.5">
        <label className={LABEL_CLS}>Colors, Alignment &amp; Spacing</label>
        <div className="grid grid-cols-3 gap-2">
          <label className="text-[10px] text-[#A69C93] flex flex-col gap-1">
            Background
            <input
              type="color"
              value={block.bgColor || '#0D0508'}
              onChange={(e) => patch({ bgColor: e.target.value })}
              className="w-full h-8 bg-[#140D10] border border-white/15 cursor-pointer"
            />
          </label>
          <label className="text-[10px] text-[#A69C93] flex flex-col gap-1">
            Accent
            <input
              type="color"
              value={block.accentColor || '#D4B276'}
              onChange={(e) => patch({ accentColor: e.target.value })}
              className="w-full h-8 bg-[#140D10] border border-white/15 cursor-pointer"
            />
          </label>
          <label className="text-[10px] text-[#A69C93] flex flex-col gap-1">
            Text
            <input
              type="color"
              value={block.textColor || '#F5EFE8'}
              onChange={(e) => patch({ textColor: e.target.value })}
              className="w-full h-8 bg-[#140D10] border border-white/15 cursor-pointer"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={LABEL_CLS}>Align</label>
            <select
              value={block.textAlign ?? 'center'}
              onChange={(e) =>
                patch({ textAlign: e.target.value as CustomBlock['textAlign'] })
              }
              className={INPUT_CLS}
            >
              <option value="left" className="bg-[#140D10]">Left</option>
              <option value="center" className="bg-[#140D10]">Center</option>
              <option value="right" className="bg-[#140D10]">Right</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Padding / Size</label>
            <select
              value={block.paddingY ?? 'md'}
              onChange={(e) => {
                const v = e.target.value as 'sm' | 'md' | 'lg';
                patch({ paddingY: v, height: v });
              }}
              className={INPUT_CLS}
            >
              <option value="sm" className="bg-[#140D10]">Compact</option>
              <option value="md" className="bg-[#140D10]">Medium</option>
              <option value="lg" className="bg-[#140D10]">Spacious</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
