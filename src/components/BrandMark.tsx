import { useId } from 'react';

export type BrandMarkVariant = 'lilac' | 'light' | 'dark' | 'mono';

interface BrandMarkProps {
  className?: string;
  variant?: BrandMarkVariant;
  animated?: boolean;
}

export function BrandMark({
  className = 'h-8 w-8',
  variant = 'lilac',
  animated = true,
}: BrandMarkProps) {
  const uid = useId().replace(/:/g, '');

  const palette = {
    lilac: {
      ringPrimary: '#8270D8',
      ringSecondary: '#B7A9E8',
      coreStart: '#B7A9E8',
      coreEnd: '#30283E',
      highlight: '#FFFFFF',
      nodePrimary: '#8270D8',
      nodeSecondary: '#B7A9E8',
    },
    light: {
      ringPrimary: '#B7A9E8',
      ringSecondary: '#E8E2F5',
      coreStart: '#FFFFFF',
      coreEnd: '#B7A9E8',
      highlight: '#FFFFFF',
      nodePrimary: '#FFFFFF',
      nodeSecondary: '#B7A9E8',
    },
    dark: {
      ringPrimary: '#30283E',
      ringSecondary: '#8270D8',
      coreStart: '#8270D8',
      coreEnd: '#30283E',
      highlight: '#F7F5FA',
      nodePrimary: '#8270D8',
      nodeSecondary: '#30283E',
    },
    mono: {
      ringPrimary: 'currentColor',
      ringSecondary: 'currentColor',
      coreStart: 'currentColor',
      coreEnd: 'currentColor',
      highlight: '#FFFFFF',
      nodePrimary: 'currentColor',
      nodeSecondary: 'currentColor',
    },
  }[variant];

  const gradId = `orbit-core-${uid}`;

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={palette.coreStart} />
          <stop offset="100%" stopColor={palette.coreEnd} />
        </radialGradient>
      </defs>

      {/* Anneau orbital secondaire incliné + satellite opposé */}
      <g className={animated ? 'gp-logo-ring-secondary' : undefined}>
        <ellipse
          cx="20"
          cy="20"
          rx="15.5"
          ry="7.4"
          transform="rotate(32 20 20)"
          stroke={palette.ringSecondary}
          strokeWidth="1.7"
          strokeOpacity={variant === 'mono' ? '0.45' : '0.85'}
        />
        {variant !== 'mono' && (
          <circle
            cx="4.5"
            cy="20"
            r="1.15"
            transform="rotate(32 20 20)"
            fill={palette.nodeSecondary}
          />
        )}
      </g>

      {/* Anneau orbital principal incliné + satellite lumineux */}
      <g className={animated ? 'gp-logo-ring-primary' : undefined}>
        <ellipse
          cx="20"
          cy="20"
          rx="15.5"
          ry="7.4"
          transform="rotate(-32 20 20)"
          stroke={palette.ringPrimary}
          strokeWidth="2"
        />
        {variant !== 'mono' && (
          <circle
            cx="35.5"
            cy="20"
            r="1.45"
            transform="rotate(-32 20 20)"
            fill={palette.nodePrimary}
          />
        )}
      </g>

      {/* Noyau central sphérique avec pulsation douce */}
      <g className={animated ? 'gp-logo-core' : undefined}>
        <circle cx="20" cy="20" r="5.5" fill={`url(#${gradId})`} />
        {variant !== 'mono' && (
          <circle cx="18.3" cy="18.1" r="1.4" fill={palette.highlight} fillOpacity="0.72" />
        )}
      </g>
    </svg>
  );
}

interface BrandLogoProps {
  variant?: BrandMarkVariant;
  compact?: boolean;
  animated?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = 'lilac',
  compact = false,
  animated = true,
  className = '',
}: BrandLogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#30283E]';

  return (
    <span
      className={`group gp-brand-logo inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}
    >
      <BrandMark
        className="h-7 w-7 shrink-0 transition-transform duration-300 group-hover:scale-110"
        variant={variant}
        animated={animated}
      />
      {!compact && (
        <span className={`text-[17px] font-bold tracking-tight ${textColor}`}>
          GrowthPilot AI
        </span>
      )}
    </span>
  );
}

interface OrbitLoaderProps {
  size?: 'sm' | 'md' | 'lg';
}

export function OrbitLoader({ size = 'md' }: OrbitLoaderProps) {
  const dims =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-16 w-16' : 'h-12 w-12';
  const coreDims =
    size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <div className={`relative inline-flex items-center justify-center ${dims}`} aria-hidden="true">
      <div className="absolute inset-0 rounded-full border-2 border-[#B7A9E8]/55 border-t-[#8270D8] animate-slow-orbit" />
      <div className="absolute inset-1.5 rounded-full border border-[#8270D8]/40 border-b-[#30283E]/60 animate-slow-orbit-reverse" />
      <div
        className={`${coreDims} rounded-full bg-gradient-to-br from-[#B7A9E8] to-[#8270D8] shadow-xs`}
      />
    </div>
  );
}
