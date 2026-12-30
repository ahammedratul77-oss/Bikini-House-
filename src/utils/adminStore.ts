import { DEFAULT_SITE_CONFIG, type CustomMediaSlot, type Product, type SiteConfig } from '../types';

const DB_NAME = 'sexhouse_admin_db_v1';
const DB_VERSION = 2;
const PRODUCTS_STORE = 'custom_products';
const META_STORE = 'meta';
const BLOBS_STORE = 'media_blobs';

export const MAX_VIDEO_BYTES = 1024 * 1024 * 1024; // 1 GB (1,073,741,824 bytes)

export const DEFAULT_VIDEO_POSTER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
      <defs>
        <radialGradient id="g" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stop-color="#6B0E1D"/>
          <stop offset="60%" stop-color="#1E060B"/>
          <stop offset="100%" stop-color="#070304"/>
        </radialGradient>
      </defs>
      <rect width="600" height="800" fill="url(#g)"/>
      <circle cx="300" cy="360" r="64" fill="none" stroke="#D4B276" stroke-width="2.5" stroke-opacity="0.8"/>
      <polygon points="282,328 282,392 336,360" fill="#D4B276"/>
      <text x="300" y="472" text-anchor="middle" fill="#F5EFE8" font-family="Georgia,serif" font-size="22" letter-spacing="6">18+ FILM</text>
    </svg>`
  );

export interface AdminMetaState {
  customCategories: string[];
  hiddenIds: string[];
}

interface MediaBlobRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  size: number;
  createdAt: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(PRODUCTS_STORE)) {
        db.createObjectStore(PRODUCTS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE);
      }
      if (!db.objectStoreNames.contains(BLOBS_STORE)) {
        db.createObjectStore(BLOBS_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveMediaBlob(id: string, blob: Blob): Promise<void> {
  const db = await openDB();
  const record: MediaBlobRecord = {
    id,
    blob,
    mimeType: blob.type || 'video/mp4',
    size: blob.size,
    createdAt: Date.now(),
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(BLOBS_STORE, 'readwrite');
    tx.objectStore(BLOBS_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to store video in browser storage'));
    tx.onabort = () => reject(tx.error ?? new Error('Storage quota exceeded while saving video'));
  });
}

export async function loadMediaBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(BLOBS_STORE, 'readonly');
      const req = tx.objectStore(BLOBS_STORE).get(id);
      req.onsuccess = () => {
        const rec = req.result as MediaBlobRecord | undefined;
        resolve(rec?.blob ?? null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function deleteMediaBlob(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(BLOBS_STORE, 'readwrite');
      tx.objectStore(BLOBS_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore cleanup failure
  }
}

export async function loadAdminProducts(): Promise<Product[]> {
  try {
    const db = await openDB();
    const rows = await new Promise<Product[]>((resolve, reject) => {
      const tx = db.transaction(PRODUCTS_STORE, 'readonly');
      const store = tx.objectStore(PRODUCTS_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (req.result as Product[]) ?? [];
        list.sort((a, b) => a.featuredOrder - b.featuredOrder);
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });

    // Hydrate runtime object URLs for locally stored videos
    const hydrated = await Promise.all(
      rows.map(async (item) => {
        if (item.mediaType === 'video' && item.videoBlobId) {
          const blob = await loadMediaBlob(item.videoBlobId);
          if (blob) {
            return { ...item, videoUrl: URL.createObjectURL(blob) };
          }
        }
        return item;
      })
    );
    return hydrated;
  } catch {
    return [];
  }
}

function stripRuntimeVideoUrl(product: Product): Product {
  if (product.mediaType === 'video' && product.videoBlobId) {
    // Never persist ephemeral blob: URLs; rebuild them from IndexedDB on load
    return { ...product, videoUrl: undefined };
  }
  return product;
}

export async function saveAdminProduct(product: Product): Promise<void> {
  const db = await openDB();
  const clean = stripRuntimeVideoUrl(product);
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(PRODUCTS_STORE, 'readwrite');
    tx.objectStore(PRODUCTS_STORE).put(clean);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveManyAdminProducts(products: Product[]): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(PRODUCTS_STORE, 'readwrite');
    const store = tx.objectStore(PRODUCTS_STORE);
    products.forEach((p) => store.put(stripRuntimeVideoUrl(p)));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteAdminProduct(productOrId: string | Product): Promise<void> {
  const id = typeof productOrId === 'string' ? productOrId : productOrId.id;
  if (typeof productOrId !== 'string' && productOrId.videoBlobId) {
    await deleteMediaBlob(productOrId.videoBlobId);
  }
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(PRODUCTS_STORE, 'readwrite');
    tx.objectStore(PRODUCTS_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadAdminMeta(): Promise<AdminMetaState> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(META_STORE, 'readonly');
      const store = tx.objectStore(META_STORE);
      const req = store.get('settings');
      req.onsuccess = () => {
        const val = req.result as AdminMetaState | undefined;
        resolve({
          customCategories: Array.isArray(val?.customCategories) ? val.customCategories : [],
          hiddenIds: Array.isArray(val?.hiddenIds) ? val.hiddenIds : [],
        });
      };
      req.onerror = () => resolve({ customCategories: [], hiddenIds: [] });
    });
  } catch {
    return { customCategories: [], hiddenIds: [] };
  }
}

export async function saveAdminMeta(meta: AdminMetaState): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(META_STORE, 'readwrite');
    tx.objectStore(META_STORE).put(meta, 'settings');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function stripSlotRuntimeUrl(slot: CustomMediaSlot): CustomMediaSlot {
  if (slot.mediaType === 'video' && slot.videoBlobId) {
    return { ...slot, videoUrl: undefined };
  }
  return slot;
}

async function hydrateSlot(slot: CustomMediaSlot | undefined, fallback: CustomMediaSlot): Promise<CustomMediaSlot> {
  if (!slot) return fallback;
  const merged: CustomMediaSlot = { ...fallback, ...slot };
  if (merged.mode === 'custom' && merged.mediaType === 'video' && merged.videoBlobId) {
    const blob = await loadMediaBlob(merged.videoBlobId);
    if (blob) {
      merged.videoUrl = URL.createObjectURL(blob);
    }
  }
  return merged;
}

async function hydrateMediaItem(item: {
  id: string;
  mediaType: 'image' | 'video';
  imageUrl?: string;
  videoUrl?: string;
  videoBlobId?: string;
  videoSizeBytes?: number;
  caption?: string;
  muted?: boolean;
}) {
  if (item.mediaType === 'video' && item.videoBlobId) {
    const blob = await loadMediaBlob(item.videoBlobId);
    if (blob) {
      return { ...item, videoUrl: URL.createObjectURL(blob) };
    }
  }
  return item;
}

function stripMediaItem<T extends { mediaType: 'image' | 'video'; videoBlobId?: string; videoUrl?: string }>(
  item: T | undefined
): T | undefined {
  if (!item) return undefined;
  if (item.mediaType === 'video' && item.videoBlobId) {
    return { ...item, videoUrl: undefined };
  }
  return item;
}

export async function loadSiteConfig(): Promise<SiteConfig> {
  try {
    const db = await openDB();
    const raw = await new Promise<Partial<SiteConfig> | undefined>((resolve) => {
      const tx = db.transaction(META_STORE, 'readonly');
      const req = tx.objectStore(META_STORE).get('siteConfig');
      req.onsuccess = () => resolve(req.result as Partial<SiteConfig> | undefined);
      req.onerror = () => resolve(undefined);
    });
    if (!raw) return DEFAULT_SITE_CONFIG;

    const [heroMedia, poolSlot1, poolSlot2, moodLeftSlot, moodRightSlot, ageGateBg] =
      await Promise.all([
        hydrateSlot(raw.heroMedia, DEFAULT_SITE_CONFIG.heroMedia),
        hydrateSlot(raw.poolSlot1, DEFAULT_SITE_CONFIG.poolSlot1),
        hydrateSlot(raw.poolSlot2, DEFAULT_SITE_CONFIG.poolSlot2),
        hydrateSlot(raw.moodLeftSlot, DEFAULT_SITE_CONFIG.moodLeftSlot),
        hydrateSlot(raw.moodRightSlot, DEFAULT_SITE_CONFIG.moodRightSlot),
        hydrateSlot(raw.ageGateBg, DEFAULT_SITE_CONFIG.ageGateBg),
      ]);

    const rawBlocks = Array.isArray(raw.customBlocks) ? raw.customBlocks : [];
    const hydratedBlocks = await Promise.all(
      rawBlocks.map(async (blk) => {
        const media = blk.media ? await hydrateMediaItem(blk.media) : undefined;
        const gallery = Array.isArray(blk.gallery)
          ? await Promise.all(blk.gallery.map((g) => hydrateMediaItem(g)))
          : undefined;
        return { ...blk, media, gallery };
      })
    );

    const rawOrder = Array.isArray(raw.sectionOrder) ? raw.sectionOrder : [];
    const mergedOrder = Array.from(
      new Set([...rawOrder, ...DEFAULT_SITE_CONFIG.sectionOrder])
    ).filter((id) => DEFAULT_SITE_CONFIG.sectionOrder.includes(id));

    return {
      ...DEFAULT_SITE_CONFIG,
      ...raw,
      navLabels: {
        ...DEFAULT_SITE_CONFIG.navLabels,
        ...(raw.navLabels ?? {}),
      },
      theme: {
        ...DEFAULT_SITE_CONFIG.theme,
        ...(raw.theme ?? {}),
      },
      marqueeItems:
        Array.isArray(raw.marqueeItems) && raw.marqueeItems.length > 0
          ? raw.marqueeItems
          : DEFAULT_SITE_CONFIG.marqueeItems,
      sectionOrder: mergedOrder,
      sections: {
        ...DEFAULT_SITE_CONFIG.sections,
        ...(raw.sections ?? {}),
      },
      heroMedia,
      poolSlot1,
      poolSlot2,
      moodLeftSlot,
      moodRightSlot,
      ageGateBg,
      customBlocks: hydratedBlocks,
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const db = await openDB();
  const cleanBlocks = (config.customBlocks ?? []).map((blk) => ({
    ...blk,
    media: stripMediaItem(blk.media),
    gallery: blk.gallery?.map((g) => stripMediaItem(g)!).filter(Boolean),
  }));
  const clean: SiteConfig = {
    ...config,
    heroMedia: stripSlotRuntimeUrl(config.heroMedia),
    poolSlot1: stripSlotRuntimeUrl(config.poolSlot1),
    poolSlot2: stripSlotRuntimeUrl(config.poolSlot2),
    moodLeftSlot: stripSlotRuntimeUrl(config.moodLeftSlot),
    moodRightSlot: stripSlotRuntimeUrl(config.moodRightSlot),
    ageGateBg: stripSlotRuntimeUrl(config.ageGateBg),
    customBlocks: cleanBlocks,
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(META_STORE, 'readwrite');
    tx.objectStore(META_STORE).put(clean, 'siteConfig');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function resetSiteConfig(): Promise<void> {
  const slotBlobIds = [
    'site-blob-heroMedia',
    'site-blob-poolSlot1',
    'site-blob-poolSlot2',
    'site-blob-moodLeftSlot',
    'site-blob-moodRightSlot',
    'site-blob-ageGateBg',
  ];
  // Also delete any block video blobs referenced in current siteConfig
  try {
    const db = await openDB();
    const existing = await new Promise<Partial<SiteConfig> | undefined>((resolve) => {
      const tx = db.transaction(META_STORE, 'readonly');
      const req = tx.objectStore(META_STORE).get('siteConfig');
      req.onsuccess = () => resolve(req.result as Partial<SiteConfig> | undefined);
      req.onerror = () => resolve(undefined);
    });
    if (existing?.customBlocks) {
      for (const blk of existing.customBlocks) {
        if (blk.media?.videoBlobId) slotBlobIds.push(blk.media.videoBlobId);
        blk.gallery?.forEach((g) => {
          if (g.videoBlobId) slotBlobIds.push(g.videoBlobId);
        });
      }
    }
  } catch {
    // ignore
  }
  await Promise.all(slotBlobIds.map((id) => deleteMediaBlob(id)));
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(META_STORE, 'readwrite');
    tx.objectStore(META_STORE).delete('siteConfig');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getStorageEstimate(): Promise<{ usage: number; quota: number } | null> {
  try {
    if (!navigator.storage?.estimate) return null;
    const est = await navigator.storage.estimate();
    return {
      usage: est.usage ?? 0,
      quota: est.quota ?? 0,
    };
  } catch {
    return null;
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes >= 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (bytes >= 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${bytes} B`;
}

export function isVideoFile(file: File): boolean {
  if (file.type.startsWith('video/')) return true;
  return /\.(mp4|webm|mov|m4v|ogv|ogg|mkv|avi)$/i.test(file.name);
}

export function isVideoUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return /\.(mp4|webm|mov|m4v|ogv|ogg|mkv)$/i.test(parsed.pathname);
  } catch {
    return /\.(mp4|webm|mov|m4v|ogv|ogg|mkv)$/i.test(url);
  }
}

export async function captureVideoPoster(source: File | string): Promise<string> {
  return new Promise((resolve) => {
    const isFile = typeof source !== 'string';
    const srcUrl = isFile ? URL.createObjectURL(source) : source;
    const video = document.createElement('video');
    let settled = false;

    const finish = (poster: string) => {
      if (settled) return;
      settled = true;
      video.pause();
      video.removeAttribute('src');
      video.load();
      if (isFile) URL.revokeObjectURL(srcUrl);
      resolve(poster);
    };

    const timeout = window.setTimeout(() => finish(DEFAULT_VIDEO_POSTER), 6000);

    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    if (!isFile) video.crossOrigin = 'anonymous';

    video.onerror = () => {
      window.clearTimeout(timeout);
      finish(DEFAULT_VIDEO_POSTER);
    };

    video.onloadedmetadata = () => {
      const targetTime =
        Number.isFinite(video.duration) && video.duration > 0
          ? Math.min(0.6, video.duration / 3)
          : 0;
      try {
        video.currentTime = targetTime;
      } catch {
        window.clearTimeout(timeout);
        finish(DEFAULT_VIDEO_POSTER);
      }
    };

    video.onseeked = () => {
      window.clearTimeout(timeout);
      try {
        const vw = video.videoWidth || 600;
        const vh = video.videoHeight || 800;
        const maxW = 720;
        const scale = vw > maxW ? maxW / vw : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(vw * scale);
        canvas.height = Math.round(vh * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(DEFAULT_VIDEO_POSTER);
          return;
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        finish(dataUrl || DEFAULT_VIDEO_POSTER);
      } catch {
        finish(DEFAULT_VIDEO_POSTER);
      }
    };

    video.src = srcUrl;
  });
}

export async function fileToOptimizedDataUrl(
  file: File,
  maxWidth = 1400,
  quality = 0.86
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      // Keep SVG and GIF untouched to preserve vector sharpness / animation
      if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        if (img.width <= maxWidth) {
          resolve(dataUrl);
          return;
        }
        const scale = maxWidth / img.width;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function titleFromFilename(filename: string): string {
  const base = filename
    .replace(/\.[^/.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b[a-f0-9]{6,}\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!base) return 'Custom Vault Piece';
  return base
    .split(' ')
    .slice(0, 5)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
