export const DEFAULT_CATEGORIES = [
  'Dark Fantasy & Couture',
  'Metallic & Luxe',
  'Signature Bikinis',
  'Prints & Texture',
  'Intimates & Lace',
] as const;

export type ProductCategory = string;

export type FilterKey = string;

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export type AmbienceMode = 'obsidian' | 'crimson';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  price: number;
  color: string;
  colorHex: string;
  image: string;
  description: string;
  fabric: string;
  fit: string;
  care: string;
  sizes: string[];
  tag?: 'New Arrival' | 'Limited' | 'Bestseller' | '18+ Vault';
  featuredOrder: number;
  isNew?: boolean;
  isCustom?: boolean;
  inVault?: boolean;
  mediaType?: 'image' | 'video';
  videoUrl?: string;
  videoBlobId?: string;
  videoSizeBytes?: number;
  videoMimeType?: string;
}

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  items: {
    name: string;
    size: string;
    quantity: number;
    price: number;
    image: string;
    color: string;
  }[];
  subtotal: number;
  discount?: number;
  promoCode?: string;
  shipping: number;
  total: number;
  paymentMethod: 'COD' | 'BKASH' | 'NAGAD' | 'ROCKET' | 'CARD';
  paymentRef?: string;
  customer: {
    fullName: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    postalCode: string;
  };
}

export interface CustomMediaSlot {
  mode: 'default' | 'custom';
  mediaType: 'image' | 'video';
  imageUrl?: string; // photo dataURL/URL OR video poster dataURL
  videoUrl?: string; // runtime blob URL or direct https video URL
  videoBlobId?: string; // IndexedDB media_blobs key for up to 1GB local video
  videoSizeBytes?: number;
  label?: string;
  headline?: string;
  muted?: boolean;
}

export type SectionId =
  | 'vault'
  | 'collection'
  | 'midnightPool'
  | 'moodBanner'
  | 'lookbook'
  | 'runwayStrip';

export const DEFAULT_SECTION_ORDER: SectionId[] = [
  'vault',
  'collection',
  'midnightPool',
  'moodBanner',
  'lookbook',
  'runwayStrip',
];

export type BlockPosition =
  | 'after-hero'
  | 'after-vault'
  | 'after-collection'
  | 'after-pool'
  | 'after-mood'
  | 'after-lookbook'
  | 'before-footer';

export type CustomBlockType =
  | 'heading'
  | 'hero-media'
  | 'split'
  | 'gallery'
  | 'button-cta'
  | 'announcement'
  | 'faq'
  | 'spacer';

export interface BlockMediaItem {
  id: string;
  mediaType: 'image' | 'video';
  imageUrl?: string;
  videoUrl?: string;
  videoBlobId?: string;
  videoSizeBytes?: number;
  caption?: string;
  muted?: boolean;
}

export interface BlockFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface CustomBlock {
  id: string;
  type: CustomBlockType;
  enabled: boolean;
  position: BlockPosition;
  title?: string;
  eyebrow?: string;
  subtitle?: string;
  accentWord?: string;
  buttonLabel?: string;
  buttonAction?: 'scroll-vault' | 'scroll-collection' | 'open-reel' | 'url';
  buttonUrl?: string;
  secondaryButtonLabel?: string;
  secondaryButtonUrl?: string;
  textAlign?: 'left' | 'center' | 'right';
  bgColor?: string;
  accentColor?: string;
  textColor?: string;
  paddingY?: 'sm' | 'md' | 'lg';
  imagePosition?: 'left' | 'right';
  columns?: 2 | 3 | 4;
  height?: 'sm' | 'md' | 'lg';
  media?: BlockMediaItem;
  gallery?: BlockMediaItem[];
  faqItems?: BlockFaqItem[];
}

export interface SiteTheme {
  accentColor: string;
  goldColor: string;
  bgColor: string;
  surfaceColor: string;
  textColor: string;
  displayFont: string;
  bodyFont: string;
  headingScale: number;
  borderRadius: number;
}

export interface SiteConfig {
  // Brand & Top Bar
  showAnnouncement: boolean;
  announcementText: string;
  brandNamePrimary: string;
  brandNameScript: string;
  brandTagline: string;
  customLogoUrl?: string;

  // Navigation Labels
  navLabels: {
    couture: string;
    swimwear: string;
    metallic: string;
    intimates: string;
    search: string;
    bag: string;
  };

  // Global Theme & Fonts
  theme: SiteTheme;

  // Hero Section (including right-hand featured photo/video slot)
  heroEyebrow: string;
  heroTitlePrefix: string;
  heroTitleAccent: string;
  heroTitleSuffix: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroReelCta: string;
  heroMedia: CustomMediaSlot;
  marqueeItems: string[];

  // Private Vault Header
  vaultEyebrow: string;
  vaultTitlePrefix: string;
  vaultTitleAccent: string;
  vaultTitleSuffix: string;
  vaultCta: string;

  // Collection Header
  collectionEyebrow: string;
  collectionTitle: string;

  // Midnight Pool Widescreen Slots (2 video/photo banners)
  poolEyebrow: string;
  poolTitlePrefix: string;
  poolTitleAccent: string;
  poolTitleSuffix: string;
  poolSubtitle: string;
  poolSlot1: CustomMediaSlot;
  poolSlot2: CustomMediaSlot;

  // Behind Closed Doors (MoodBanner)
  moodEyebrow: string;
  moodTitlePrefix: string;
  moodTitleAccent: string;
  moodTitleSuffix: string;
  moodSubtitle: string;
  moodCta: string;
  moodLeftSlot: CustomMediaSlot;
  moodRightSlot: CustomMediaSlot;

  // Lookbook Editorial Header
  lookbookEyebrow: string;
  lookbookTitlePrefix: string;
  lookbookTitleAccent: string;
  lookbookTitleSuffix: string;
  lookbookSubtitle: string;

  // Age Gate
  ageGateBadge: string;
  ageGateEyebrow: string;
  ageGateMessage: string;
  ageGateCta: string;
  ageGateBg: CustomMediaSlot;

  // Footer & Contact / Payment Info
  footerBio: string;
  footerCollectionsHeading: string;
  footerCareHeading: string;
  footerNewsletterHeading: string;
  footerNewsletterCopy: string;
  footerCopyright: string;
  footerBilling: string;
  contactEmail: string;
  contactHours: string;
  bkashNumber: string;
  nagadNumber: string;
  rocketNumber: string;

  // Section Visibility & Reordering
  sectionOrder: SectionId[];
  sections: {
    vault: boolean;
    collection: boolean;
    midnightPool: boolean;
    moodBanner: boolean;
    lookbook: boolean;
    runwayStrip: boolean;
  };

  // WordPress / Elementor-style Custom Element Blocks
  customBlocks: CustomBlock[];
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  showAnnouncement: true,
  announcementText:
    '18+ After-Dark Couture & Swimwear · Discreet midnight packaging · Free express shipping over $180',
  brandNamePrimary: 'Bikini',
  brandNameScript: 'House',
  brandTagline: '18+ Private Atelier',

  navLabels: {
    couture: 'Couture',
    swimwear: 'Swimwear',
    metallic: 'Metallic',
    intimates: 'Intimates',
    search: 'Search',
    bag: 'Bag',
  },

  theme: {
    accentColor: '#A8162C',
    goldColor: '#D4B276',
    bgColor: '#050304',
    surfaceColor: '#120B0D',
    textColor: '#F5EFE8',
    displayFont: 'Bodoni Moda',
    bodyFont: 'DM Sans',
    headingScale: 1,
    borderRadius: 0,
  },

  heroEyebrow: '18+ Private Atelier · After-Dark Edition',
  heroTitlePrefix: 'Pure temptation,',
  heroTitleAccent: 'unfastened',
  heroTitleSuffix: 'after midnight.',
  heroSubtitle:
    'unapologetic adult silhouettes built to stop breath — wet-look crimson cuts, buckled black harnesses, gilded body chains, and sheer Chantilly lace.',
  heroPrimaryCta: 'Enter Dark Vault',
  heroReelCta: 'After-Dark Reel',
  heroMedia: {
    mode: 'default',
    mediaType: 'image',
    label: 'Look 01 · Midnight Spotlight',
    headline: 'Candlelit Velvet',
    muted: true,
  },
  marqueeItems: [
    '18+ Midnight Sin Velvet',
    'Crimson Harness Couture',
    'Wet-Look Noir Silk',
    'Penthouse Lace Drops',
    'Gold Body Chains',
    'Candlelit Micro Cuts',
    'Vinyl-Sheen Scarlet',
    'Forbidden After-Dark Vault',
  ],

  vaultEyebrow: 'Private Vault · 18+ Forbidden Couture',
  vaultTitlePrefix: 'Forbidden velvet,',
  vaultTitleAccent: 'sculpted curves',
  vaultTitleSuffix: '& dark desire.',
  vaultCta: 'Enter Dark Vault',

  collectionEyebrow: 'Archive & Boutique',
  collectionTitle: 'The Complete Collection',

  poolEyebrow: 'Midnight Pool Films · Widescreen 18+ Edit',
  poolTitlePrefix: 'Wet skin,',
  poolTitleAccent: 'low lights',
  poolTitleSuffix: '& warm water.',
  poolSubtitle:
    'Tap either widescreen frame to launch the full-screen After-Dark Reel or inspect the piece.',
  poolSlot1: {
    mode: 'default',
    mediaType: 'image',
    label: 'Scene 01 · Candlelit Water',
    headline: 'Wet-look noir, carved in shadow.',
    muted: true,
  },
  poolSlot2: {
    mode: 'default',
    mediaType: 'image',
    label: 'Scene 02 · Twilight Infinity Edge',
    headline: 'Molten gold after sundown.',
    muted: true,
  },

  moodEyebrow: 'Behind Closed Doors · 18+',
  moodTitlePrefix: 'Sheer lace, bare shoulders &',
  moodTitleAccent: 'late-night',
  moodTitleSuffix: 'obsession.',
  moodSubtitle:
    'Scalloped Chantilly robes, balcony underwire lace, and second-skin midnight satin made to linger long after the room lights drop low.',
  moodCta: 'Explore Intimates & Lace',
  moodLeftSlot: {
    mode: 'default',
    mediaType: 'image',
    muted: true,
  },
  moodRightSlot: {
    mode: 'default',
    mediaType: 'image',
    muted: true,
  },

  lookbookEyebrow: 'Editorial Chapter · Summer to Twilight',
  lookbookTitlePrefix: 'The',
  lookbookTitleAccent: 'After-Hours',
  lookbookTitleSuffix: 'Lookbook',
  lookbookSubtitle:
    'A focused study in plush midnight velvet, luminous satin, architectural cutouts, and sheer embroidered tulle. Select any frame to inspect fit and construction.',

  ageGateBadge: '18',
  ageGateEyebrow: 'Adults Only · Restricted Velvet Vault',
  ageGateMessage:
    'Private after-dark boutique featuring bold swimwear, crimson fantasy couture, harness silhouettes, and sheer Chantilly intimates strictly for adults 18+.',
  ageGateCta: 'I am 18+ — Enter Vault',
  ageGateBg: {
    mode: 'default',
    mediaType: 'image',
    muted: true,
  },

  footerBio:
    'Adults-only 18+ couture swimwear, metallic evening sets, and sheer Chantilly lace crafted for unapologetic midnight desire.',
  footerCollectionsHeading: 'Collections',
  footerCareHeading: 'Client Care',
  footerNewsletterHeading: 'Private List',
  footerNewsletterCopy:
    'Invitation-only access to limited metallic drops, midnight velvet releases, and 18+ vault previews.',
  footerCopyright: '© 2026 BIKINI HOUSE · Adults Only 18+. All rights reserved.',
  footerBilling: 'Discreet billing: BH Atelier',
  contactEmail: 'ahammedratul77@gmail.com',
  contactHours: 'Mon–Sun · 10:00 AM – 10:00 PM',
  bkashNumber: '',
  nagadNumber: '',
  rocketNumber: '',

  sectionOrder: [...DEFAULT_SECTION_ORDER],
  sections: {
    vault: true,
    collection: true,
    midnightPool: true,
    moodBanner: true,
    lookbook: true,
    runwayStrip: true,
  },
  customBlocks: [],
};

