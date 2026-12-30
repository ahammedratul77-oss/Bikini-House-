import type { BlockPosition, CustomBlock, CustomBlockType, SectionId } from '../types';

export const BLOCK_POSITION_OPTIONS: { value: BlockPosition; label: string }[] = [
  { value: 'after-hero', label: 'Right After Hero' },
  { value: 'after-vault', label: 'After Private Vault' },
  { value: 'after-collection', label: 'After Product Catalog' },
  { value: 'after-pool', label: 'After Midnight Pool' },
  { value: 'after-mood', label: 'After Behind Closed Doors' },
  { value: 'after-lookbook', label: 'After Lookbook' },
  { value: 'before-footer', label: 'Right Before Footer' },
];

export const SECTION_META: Record<SectionId, { label: string; anchor: string; editTarget: string }> = {
  vault: { label: 'Private Vault Showcase', anchor: 'vault', editTarget: 'vault' },
  collection: { label: 'Product Catalog Grid', anchor: 'collection', editTarget: 'collection' },
  midnightPool: { label: 'Midnight Pool Widescreen', anchor: 'after-dark', editTarget: 'pool' },
  moodBanner: { label: 'Behind Closed Doors', anchor: 'mood', editTarget: 'mood' },
  lookbook: { label: 'After-Hours Lookbook', anchor: 'lookbook', editTarget: 'lookbook' },
  runwayStrip: { label: 'Midnight Runway Strip', anchor: 'lookbook', editTarget: 'visibility' },
};

export const BLOCK_TEMPLATES: {
  type: CustomBlockType;
  label: string;
  description: string;
}[] = [
  {
    type: 'heading',
    label: 'Editorial Heading',
    description: 'Big serif headline, eyebrow, subtitle & action button',
  },
  {
    type: 'hero-media',
    label: 'Full-Width Photo/Video Banner',
    description: 'Widescreen banner with photo or 1 GB video + overlay text',
  },
  {
    type: 'split',
    label: 'Split Story (Media + Text)',
    description: 'Photo/video on left or right paired with text & button',
  },
  {
    type: 'gallery',
    label: 'Photo / Video Grid Gallery',
    description: '2, 3, or 4 column visual lookbook gallery',
  },
  {
    type: 'button-cta',
    label: 'Promo CTA Box',
    description: 'High-impact crimson callout box with 1–2 buttons',
  },
  {
    type: 'announcement',
    label: 'Scrolling Marquee Strip',
    description: 'Moving announcement ribbon anywhere on the page',
  },
  {
    type: 'faq',
    label: 'FAQ Accordion',
    description: 'Expandable questions & answers section',
  },
  {
    type: 'spacer',
    label: 'Divider / Spacer',
    description: 'Ornamental gold-crimson hairline separator with optional label',
  },
];

export const DISPLAY_FONT_OPTIONS = [
  { value: 'Bodoni Moda', label: 'Bodoni Moda (Luxury High-Contrast)' },
  { value: 'Playfair Display', label: 'Playfair Display (Classic Editorial)' },
  { value: 'Cormorant Garamond', label: 'Cormorant Garamond (Romantic Serif)' },
  { value: 'Cinzel', label: 'Cinzel (Regal Engraved Caps)' },
];

export const BODY_FONT_OPTIONS = [
  { value: 'DM Sans', label: 'DM Sans (Clean Modern)' },
  { value: 'Inter', label: 'Inter (Sharp Neutral)' },
  { value: 'IBM Plex Mono', label: 'IBM Plex Mono (Editorial Technical)' },
];

export function createDefaultBlock(
  type: CustomBlockType,
  position: BlockPosition = 'after-hero'
): CustomBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const base: CustomBlock = {
    id,
    type,
    enabled: true,
    position,
    bgColor: '#0D0508',
    accentColor: '#D4B276',
    textColor: '#F5EFE8',
    paddingY: 'md',
    textAlign: 'center',
  };

  switch (type) {
    case 'heading':
      return {
        ...base,
        eyebrow: 'Private Edition · 18+',
        title: 'Crafted to leave an',
        accentWord: 'unforgettable impression.',
        subtitle:
          'Edit every single word, color, alignment, and button directly from the live builder panel.',
        buttonLabel: 'Explore Vault',
        buttonAction: 'scroll-collection',
      };
    case 'hero-media':
      return {
        ...base,
        eyebrow: 'Featured Campaign Film',
        title: 'After-Midnight',
        accentWord: 'Spotlight',
        subtitle: 'Drop any full-width photo or looping video (up to 1 GB) behind this headline.',
        buttonLabel: 'Watch Reel',
        buttonAction: 'open-reel',
        height: 'md',
        textAlign: 'left',
        media: {
          id: `${id}-m1`,
          mediaType: 'image',
          muted: true,
        },
      };
    case 'split':
      return {
        ...base,
        eyebrow: 'Behind The Atelier',
        title: 'Tailored in',
        accentWord: 'scarlet silk.',
        subtitle:
          'Swap the photo or video on either side, flip left/right placement, and customize the call-to-action.',
        buttonLabel: 'Shop Collection',
        buttonAction: 'scroll-collection',
        imagePosition: 'left',
        textAlign: 'left',
        media: {
          id: `${id}-m1`,
          mediaType: 'image',
          muted: true,
        },
      };
    case 'gallery':
      return {
        ...base,
        eyebrow: 'Visual Archive',
        title: 'Custom Lookbook Gallery',
        columns: 3,
        gallery: [],
      };
    case 'button-cta':
      return {
        ...base,
        eyebrow: 'Limited Time · Discreet Express Shipping',
        title: 'Step Inside the 18+ Private Vault',
        subtitle: 'Customize this promo callout, change button colors, or link to any URL or section.',
        buttonLabel: 'Shop All Pieces',
        buttonAction: 'scroll-collection',
        secondaryButtonLabel: 'Play After-Dark Reel',
      };
    case 'announcement':
      return {
        ...base,
        title: '18+ VIP Drop Live Now · Discreet Midnight Delivery · New Vault Pieces Weekly',
        bgColor: '#2B060F',
        accentColor: '#D4B276',
        paddingY: 'sm',
      };
    case 'faq':
      return {
        ...base,
        eyebrow: 'Client Care',
        title: 'Frequently Asked Questions',
        faqItems: [
          {
            id: `${id}-q1`,
            question: 'How discreet is the packaging?',
            answer: 'Every order ships in unmarked matte packaging with neutral billing.',
          },
          {
            id: `${id}-q2`,
            question: 'Can I customize this FAQ from Admin Studio?',
            answer: 'Yes — add, edit, or delete questions directly from the Visual Builder or Elements tab.',
          },
        ],
      };
    case 'spacer':
      return {
        ...base,
        title: 'BIKINI HOUSE',
        height: 'sm',
        paddingY: 'sm',
      };
  }
}
