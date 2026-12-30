interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  showTag?: boolean;
  primaryText?: string;
  scriptText?: string;
  tagline?: string;
  customLogoUrl?: string;
}

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  showTag = false,
  primaryText = 'Bikini',
  scriptText = 'House',
  tagline = '18+ Private Atelier',
  customLogoUrl,
}: BrandLogoProps) {
  const iconDims =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';

  const mainSize =
    size === 'sm'
      ? 'text-[15px] tracking-[0.22em]'
      : size === 'lg'
        ? 'text-[26px] sm:text-[32px] tracking-[0.24em]'
        : 'text-[18px] sm:text-[21px] tracking-[0.22em]';

  const scriptSize =
    size === 'sm'
      ? 'text-[23px] -ml-0.5'
      : size === 'lg'
        ? 'text-[42px] sm:text-[50px] -ml-0.5'
        : 'text-[29px] sm:text-[33px] -ml-0.5';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 select-none">
      <img
        src={customLogoUrl || '/logo-mark.png?v=2'}
        alt={`${primaryText} ${scriptText} emblem`}
        className={`${iconDims} shrink-0 rounded-full object-cover shadow-[0_0_20px_rgba(214,32,60,0.52)]`}
        draggable={false}
      />

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
            <span className={`font-logo font-semibold text-[#F5EFE8] uppercase ${mainSize}`}>
              {primaryText}
            </span>
            <span
              className={`font-script font-normal text-[#FF3B5C] logo-crimson-glow leading-[0.72] ${scriptSize}`}
            >
              {scriptText}
            </span>
          </span>
          {showTag && (
            <span className="mt-1.5 text-[9px] font-mono tracking-[0.28em] uppercase text-[#D4B276]">
              {tagline}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
