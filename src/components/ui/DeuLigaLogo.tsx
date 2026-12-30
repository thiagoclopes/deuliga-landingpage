import { useId } from 'react';

export interface DeuLigaLogoProps {
  variant?: 'default' | 'reversed' | 'compact' | 'icon';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const PIN_PATH =
  'M56 7C47.7 7 41 13.7 41 22C41 31.8 53.2 42.3 55.1 43.9C55.6 44.3 56.4 44.3 56.9 43.9C58.8 42.3 71 31.8 71 22C71 13.7 64.3 7 56 7Z';

function CourtIcon({
  courtColor,
  pinColor,
  className = '',
}: {
  courtColor: string;
  pinColor: string;
  className?: string;
}) {
  const uid = useId();
  const courtMaskId = `court-cutout-${uid}`;
  const pinMaskId = `pin-hole-${uid}`;

  return (
    <svg
      viewBox="0 0 112 86"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <mask id={courtMaskId}>
          <rect x="0" y="0" width="112" height="86" fill="white" />
          <path
            d={PIN_PATH}
            fill="black"
            stroke="black"
            strokeWidth="7"
            strokeLinejoin="round"
          />
        </mask>
        <mask id={pinMaskId}>
          <rect x="0" y="0" width="112" height="86" fill="white" />
          <circle cx="56" cy="21.5" r="5.4" fill="black" />
        </mask>
      </defs>

      <g mask={`url(#${courtMaskId})`} stroke={courtColor} strokeLinecap="round" strokeLinejoin="round">
        {/* Borda trapezoidal em perspectiva */}
        <path
          d="M27 33H85C88.3 33 91.2 35.1 92.2 38.2L103 70.6C104.3 74.6 101.4 78.6 97.2 78.6H14.8C10.6 78.6 7.7 74.6 9 70.6L19.8 38.2C20.8 35.1 23.7 33 27 33Z"
          strokeWidth="5.4"
        />
        {/* Linha central */}
        <line x1="56" y1="33" x2="56" y2="78.6" strokeWidth="3.6" />
        {/* Círculo central em perspectiva */}
        <ellipse cx="56" cy="56" rx="11.5" ry="9.5" strokeWidth="3.6" />
        {/* Área esquerda */}
        <path
          d="M17.2 46.5H28.8C30.1 46.5 31 47.7 30.7 48.9L27.8 63.1C27.5 64.3 26.5 65.1 25.3 65.1H11"
          strokeWidth="3.6"
        />
        <path d="M29.4 51.6C33.4 53.3 33.4 58.9 28.4 60.6" strokeWidth="3.4" />
        {/* Área direita */}
        <path
          d="M94.8 46.5H83.2C81.9 46.5 81 47.7 81.3 48.9L84.2 63.1C84.5 64.3 85.5 65.1 86.7 65.1H101"
          strokeWidth="3.6"
        />
        <path d="M82.6 51.6C78.6 53.3 78.6 58.9 83.6 60.6" strokeWidth="3.4" />
      </g>

      {/* Pin laranja de localização */}
      <path d={PIN_PATH} fill={pinColor} mask={`url(#${pinMaskId})`} />
    </svg>
  );
}

export function DeuLigaLogo({
  variant = 'default',
  className = '',
  size = 'md',
}: DeuLigaLogoProps) {
  const isReversed = variant === 'reversed';
  const courtColor = isReversed ? '#F5F1E8' : '#123B2A';
  const textColor = isReversed ? 'text-brand-cream' : 'text-brand-green';
  const dividerColor = isReversed ? 'bg-brand-cream/70' : 'bg-brand-green';
  const pinColor = '#F47A20';

  if (variant === 'icon') {
    const iconSizes = {
      sm: 'h-8 w-auto',
      md: 'h-11 w-auto',
      lg: 'h-16 w-auto',
    };
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 ${className}`}
        role="img"
        aria-label="DeuLiga"
      >
        <CourtIcon
          courtColor={courtColor}
          pinColor={pinColor}
          className={iconSizes[size]}
        />
      </span>
    );
  }

  if (variant === 'compact') {
    const compactIcon = {
      sm: 'h-10 w-auto',
      md: 'h-14 w-auto',
      lg: 'h-20 w-auto',
    };
    const compactText = {
      sm: 'text-lg',
      md: 'text-2xl',
      lg: 'text-4xl',
    };
    return (
      <span
        className={`inline-flex flex-col items-center gap-1.5 shrink-0 select-none ${className}`}
        aria-label="DeuLiga"
      >
        <CourtIcon
          courtColor={courtColor}
          pinColor={pinColor}
          className={compactIcon[size]}
        />
        <span
          className={`font-display font-extrabold tracking-[-0.035em] leading-none ${compactText[size]} ${textColor}`}
        >
          DeuLiga
        </span>
      </span>
    );
  }

  // default | reversed (horizontal com divisor vertical)
  const hIcon = {
    sm: 'h-8 w-auto',
    md: 'h-10 w-auto',
    lg: 'h-14 w-auto',
  };
  const hDivider = {
    sm: 'h-7 w-[2px]',
    md: 'h-9 w-[2.5px]',
    lg: 'h-12 w-[3px]',
  };
  const hText = {
    sm: 'text-[1.45rem]',
    md: 'text-[1.75rem]',
    lg: 'text-[2.5rem]',
  };
  const hGap = {
    sm: 'gap-2.5',
    md: 'gap-3.5',
    lg: 'gap-4',
  };

  return (
    <span
      className={`inline-flex items-center shrink-0 select-none ${hGap[size]} ${className}`}
      aria-label="DeuLiga"
    >
      <CourtIcon
        courtColor={courtColor}
        pinColor={pinColor}
        className={hIcon[size]}
      />
      <span className={`rounded-full shrink-0 ${hDivider[size]} ${dividerColor}`} />
      <span
        className={`font-display font-extrabold tracking-[-0.035em] leading-none ${hText[size]} ${textColor}`}
      >
        DeuLiga
      </span>
    </span>
  );
}
