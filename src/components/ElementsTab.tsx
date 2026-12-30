import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  MousePointerClick,
  Palette,
  Plus,
  Save,
  Trash2,
  Type,
  Blocks,
  Check,
} from 'lucide-react';
import {
  BLOCK_POSITION_OPTIONS,
  BLOCK_TEMPLATES,
  BODY_FONT_OPTIONS,
  DISPLAY_FONT_OPTIONS,
  SECTION_META,
  createDefaultBlock,
} from './blockHelpers';
import { BlockInspectorForm } from './BlockInspectorForm';
import { deleteMediaBlob } from '../utils/adminStore';
import {
  DEFAULT_SITE_CONFIG,
  type BlockPosition,
  type CustomBlock,
  type CustomBlockType,
  type Product,
  type SectionId,
  type SiteConfig,
} from '../types';

interface ElementsTabProps {
  siteConfig: SiteConfig;
  allProducts: Product[];
  onUpdateSiteConfig: (next: SiteConfig) => Promise<void>;
  onOpenVisualBuilder: (target?: string) => void;
  onStatus: (msg: string) => void;
}

export function ElementsTab({
  siteConfig,
  allProducts,
  onUpdateSiteConfig,
  onOpenVisualBuilder,
  onStatus,
}: ElementsTabProps) {
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    siteConfig.customBlocks[0]?.id ?? null
  );
  const [newPos, setNewPos] = useState<BlockPosition>('after-hero');
  const [savedFlash, setSavedFlash] = useState(false);

  const selectedBlock =
    siteConfig.customBlocks.find((b) => b.id === selectedBlockId) ?? null;

  const handleSave = async () => {
    await onUpdateSiteConfig(siteConfig);
    setSavedFlash(true);
    onStatus('Saved elements, layout order & theme live!');
    window.setTimeout(() => setSavedFlash(false), 2200);
  };

  const handleAddBlock = async (type: CustomBlockType) => {
    const blk = createDefaultBlock(type, newPos);
    const next = [...siteConfig.customBlocks, blk];
    await onUpdateSiteConfig({ ...siteConfig, customBlocks: next });
    setSelectedBlockId(blk.id);
    onStatus(`Added "${type}" element (${BLOCK_POSITION_OPTIONS.find((p) => p.value === newPos)?.label}).`);
  };

  const handleUpdateBlock = async (updated: CustomBlock) => {
    await onUpdateSiteConfig({
      ...siteConfig,
      customBlocks: siteConfig.customBlocks.map((b) => (b.id === updated.id ? updated : b)),
    });
  };

  const handleDuplicateBlock = async (blk: CustomBlock) => {
    const copy: CustomBlock = {
      ...blk,
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: blk.title ? `${blk.title} (Copy)` : undefined,
      media: blk.media ? { ...blk.media, videoBlobId: undefined } : undefined,
      gallery: blk.gallery?.map((g) => ({
        ...g,
        id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        videoBlobId: undefined,
      })),
    };
    await onUpdateSiteConfig({
      ...siteConfig,
      customBlocks: [...siteConfig.customBlocks, copy],
    });
    setSelectedBlockId(copy.id);
    onStatus('Duplicated block.');
  };

  const handleDeleteBlock = async (blk: CustomBlock) => {
    if (blk.media?.videoBlobId) {
      if (blk.media.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(blk.media.videoUrl);
      await deleteMediaBlob(blk.media.videoBlobId);
    }
    if (blk.gallery) {
      for (const g of blk.gallery) {
        if (g.videoBlobId) {
          if (g.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(g.videoUrl);
          await deleteMediaBlob(g.videoBlobId);
        }
      }
    }
    const next = siteConfig.customBlocks.filter((b) => b.id !== blk.id);
    await onUpdateSiteConfig({ ...siteConfig, customBlocks: next });
    if (selectedBlockId === blk.id) setSelectedBlockId(next[0]?.id ?? null);
    onStatus('Deleted element block.');
  };

  const handleMoveBlock = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= siteConfig.customBlocks.length) return;
    const copy = [...siteConfig.customBlocks];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    await onUpdateSiteConfig({ ...siteConfig, customBlocks: copy });
  };

  const handleMoveSection = async (idx: number, dir: -1 | 1) => {
    const order = [...siteConfig.sectionOrder];
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    const [moved] = order.splice(idx, 1);
    order.splice(target, 0, moved);
    await onUpdateSiteConfig({ ...siteConfig, sectionOrder: order });
    onStatus('Reordered homepage sections live.');
  };

  const handleToggleSection = async (secId: SectionId) => {
    await onUpdateSiteConfig({
      ...siteConfig,
      sections: {
        ...siteConfig.sections,
        [secId]: !siteConfig.sections[secId],
      },
    });
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top Banner */}
      <div className="p-4 sm:p-5 bg-[#100A0C] border border-[#D4B276]/45 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Blocks className="w-5 h-5 text-[#D4B276] mt-0.5 shrink-0" />
          <div>
            <h2 className="font-display text-xl sm:text-2xl text-[#F5EFE8]">
              Elements Library, Layout &amp; Theme
            </h2>
            <p className="text-[12px] text-[#A69C93] mt-0.5">
              Build like WordPress / Elementor: add custom blocks anywhere, reorder homepage sections, swap fonts &amp; colors, or launch Click-to-Edit Visual Builder.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenVisualBuilder('hero')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D4B276] hover:bg-[#E7C992] text-[#050304] text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer"
          >
            <MousePointerClick className="w-4 h-4" />
            Launch Visual Builder
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.1em] cursor-pointer ${
              savedFlash
                ? 'bg-[#1F5E3B] border border-[#3FA66C] text-white'
                : 'bg-[#A8162C] hover:bg-[#D6203C] text-white'
            }`}
          >
            {savedFlash ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {savedFlash ? 'Saved!' : 'Save All'}
          </button>
        </div>
      </div>

      {/* Add Element Palette */}
      <div className="p-5 bg-[#100A0C] border border-white/12 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[12px] uppercase tracking-[0.14em] text-[#D4B276]">
              + Insert New Page Element
            </p>
            <p className="text-[12px] text-[#A69C93]">
              Choose where to place it, then click any element below to drop it onto your site.
            </p>
          </div>
          <select
            value={newPos}
            onChange={(e) => setNewPos(e.target.value as BlockPosition)}
            className="h-9 px-3 bg-[#140D10] border border-[#D4B276]/50 text-[12px] text-[#F5EFE8]"
          >
            {BLOCK_POSITION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#140D10]">
                Place: {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {BLOCK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.type}
              type="button"
              onClick={() => void handleAddBlock(tpl.type)}
              className="group p-4 bg-[#0C0709] border border-white/12 hover:border-[#D4B276] hover:bg-[#A8162C]/15 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[13px] font-medium text-[#F5EFE8] group-hover:text-[#D4B276]">
                  {tpl.label}
                </span>
                <Plus className="w-4 h-4 text-[#D4B276] shrink-0" />
              </div>
              <p className="text-[11px] text-[#A69C93] leading-snug">{tpl.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Active Custom Blocks List + Live Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-4 bg-[#100A0C] border border-white/12 space-y-3 h-fit">
          <p className="text-[12px] uppercase tracking-[0.14em] text-[#D4B276] pb-2 border-b border-white/10">
            Your Added Elements ({siteConfig.customBlocks.length})
          </p>
          {siteConfig.customBlocks.length === 0 ? (
            <p className="text-[12px] text-[#A69C93] py-6 text-center">
              No custom elements added yet. Click any card above to insert your first Heading, Video Banner, Split Block, Gallery, CTA, or FAQ.
            </p>
          ) : (
            <div className="space-y-2">
              {siteConfig.customBlocks.map((blk, idx) => {
                const active = selectedBlockId === blk.id;
                const posLabel =
                  BLOCK_POSITION_OPTIONS.find((p) => p.value === blk.position)?.label ?? blk.position;
                return (
                  <div
                    key={blk.id}
                    onClick={() => setSelectedBlockId(blk.id)}
                    className={`p-3 border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      active
                        ? 'border-[#D4B276] bg-[#A8162C]/20'
                        : 'border-white/12 bg-[#0C0709] hover:border-white/30'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-[#F5EFE8] truncate">
                        {blk.title || blk.type.toUpperCase()}
                      </p>
                      <p className="text-[10px] font-mono text-[#A69C93] uppercase tracking-wider truncate">
                        {blk.type} · {posLabel} {!blk.enabled ? '· Hidden' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => void handleMoveBlock(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-[#A69C93] hover:text-[#F5EFE8] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleMoveBlock(idx, 1)}
                        disabled={idx === siteConfig.customBlocks.length - 1}
                        className="p-1 text-[#A69C93] hover:text-[#F5EFE8] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDuplicateBlock(blk)}
                        className="p-1 text-[#D4B276] hover:text-white cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteBlock(blk)}
                        className="p-1 text-[#FF4260] hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 p-5 bg-[#100A0C] border border-white/12">
          {selectedBlock ? (
            <BlockInspectorForm
              block={selectedBlock}
              allProducts={allProducts}
              onChange={handleUpdateBlock}
              onDuplicate={() => void handleDuplicateBlock(selectedBlock)}
              onDelete={() => void handleDeleteBlock(selectedBlock)}
              onStatus={onStatus}
            />
          ) : (
            <div className="py-12 text-center text-[13px] text-[#A69C93]">
              Select an element on the left or add a new element above to edit every detail.
            </div>
          )}
        </div>
      </div>

      {/* Homepage Section Order (Move Up / Down like WordPress/Elementor) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 p-5 bg-[#100A0C] border border-white/12 space-y-3">
          <p className="text-[12px] uppercase tracking-[0.14em] text-[#D4B276] pb-2 border-b border-white/10">
            Reorder Homepage Sections (Drag Order)
          </p>
          <div className="space-y-2">
            {siteConfig.sectionOrder.map((secId, idx) => {
              const meta = SECTION_META[secId];
              const visible = siteConfig.sections[secId];
              return (
                <div
                  key={secId}
                  className="p-3 bg-[#0C0709] border border-white/12 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[11px] text-[#D4B276] tabular-nums w-5">
                      0{idx + 1}
                    </span>
                    <span className={`text-[13px] truncate ${visible ? 'text-[#F5EFE8]' : 'text-[#A69C93] line-through'}`}>
                      {meta.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleMoveSection(idx, -1)}
                      disabled={idx === 0}
                      title="Move up"
                      className="p-1.5 border border-white/10 hover:border-[#D4B276] text-[#F5EFE8] disabled:opacity-25 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleMoveSection(idx, 1)}
                      disabled={idx === siteConfig.sectionOrder.length - 1}
                      title="Move down"
                      className="p-1.5 border border-white/10 hover:border-[#D4B276] text-[#F5EFE8] disabled:opacity-25 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleSection(secId)}
                      title={visible ? 'Hide section' : 'Show section'}
                      className="p-1.5 border border-white/10 hover:border-[#D4B276] cursor-pointer"
                    >
                      {visible ? (
                        <Eye className="w-3.5 h-3.5 text-[#D4B276]" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-[#FF4260]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenVisualBuilder(meta.editTarget)}
                      className="px-2.5 h-7 border border-[#D4B276]/50 text-[10px] uppercase tracking-wider text-[#D4B276] hover:bg-[#D4B276] hover:text-[#050304] cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Global Theme: Colors & Fonts */}
        <div className="lg:col-span-6 p-5 bg-[#100A0C] border border-white/12 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <p className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-[#D4B276]">
              <Palette className="w-4 h-4" /> Global Theme Colors &amp; Fonts
            </p>
            <button
              type="button"
              onClick={() =>
                void onUpdateSiteConfig({ ...siteConfig, theme: DEFAULT_SITE_CONFIG.theme })
              }
              className="text-[11px] text-[#A69C93] hover:text-[#D4B276] cursor-pointer"
            >
              Reset Theme
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(
              [
                ['accentColor', 'Accent Crimson'],
                ['goldColor', 'Gold Highlight'],
                ['bgColor', 'Page Background'],
                ['textColor', 'Body Text'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="text-[10px] font-mono uppercase tracking-wider text-[#B8AEA5] flex flex-col gap-1.5">
                {label}
                <input
                  type="color"
                  value={siteConfig.theme[key]}
                  onChange={(e) =>
                    void onUpdateSiteConfig({
                      ...siteConfig,
                      theme: { ...siteConfig.theme, [key]: e.target.value },
                    })
                  }
                  className="w-full h-10 bg-[#140D10] border border-white/15 cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#B8AEA5] mb-1.5">
                <Type className="w-3.5 h-3.5" /> Heading Font
              </label>
              <select
                value={siteConfig.theme.displayFont}
                onChange={(e) =>
                  void onUpdateSiteConfig({
                    ...siteConfig,
                    theme: { ...siteConfig.theme, displayFont: e.target.value },
                  })
                }
                className="w-full h-10 px-3 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8]"
              >
                {DISPLAY_FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value} className="bg-[#140D10]">
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#B8AEA5] mb-1.5">
                <Type className="w-3.5 h-3.5" /> Body Font
              </label>
              <select
                value={siteConfig.theme.bodyFont}
                onChange={(e) =>
                  void onUpdateSiteConfig({
                    ...siteConfig,
                    theme: { ...siteConfig.theme, bodyFont: e.target.value },
                  })
                }
                className="w-full h-10 px-3 bg-[#140D10] border border-white/15 text-[12px] text-[#F5EFE8]"
              >
                {BODY_FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value} className="bg-[#140D10]">
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-1">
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
                void onUpdateSiteConfig({
                  ...siteConfig,
                  theme: { ...siteConfig.theme, headingScale: Number(e.target.value) },
                })
              }
              className="w-full accent-[#A8162C]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
