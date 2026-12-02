import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CORE_BOX, LOGO_DARK, LOGO_LIGHT } from './logoData';

type Variant = 'dark' | 'light';

type MarkProps = {
  /** px size (the mark is square) */
  size?: number;
  /** 'dark' = for dark backgrounds, 'light' = for white backgrounds */
  variant?: Variant;
  /** blocks assemble ring by ring + the cyan core breathes */
  animated?: boolean;
  className?: string;
  title?: string;
};

/**
 * Commit AI symbol — the "C" of blue blocks around a glowing core, in the 2026 palette.
 * Pure SVG + React (no image file), animated with `motion`.
 */
export function LogoMark({ size = 40, variant = 'dark', animated = false, className, title = 'Commit AI' }: MarkProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const reduce = useReducedMotion();
  const data = variant === 'dark' ? LOGO_DARK : LOGO_LIGHT;
  const anim = animated && !reduce;
  const cs = CORE_BOX[2], cx = CORE_BOX[0] + cs / 2, cy = CORE_BOX[1] + cs / 2;

  return (
    <svg
      viewBox="10 10 180 180"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title}
      style={{ overflow: 'visible', display: 'block' }}
    >
      <defs>
        <filter id={`${uid}g`} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id={`${uid}h`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <filter id={`${uid}b`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="1" floodColor="#000" floodOpacity={data.shadowOpacity} />
        </filter>
        <linearGradient id={`${uid}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={data.core[0]} />
          <stop offset="1" stopColor={data.core[1]} />
        </linearGradient>
        {data.blocks.map(([, , , , a, b], i) => (
          <linearGradient key={i} id={`${uid}q${i}`} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
      </defs>

      {variant === 'dark' && <circle cx={cx} cy={cy} r="62" fill="#1D63D8" opacity={0.16} filter={`url(#${uid}h)`} />}

      {data.blocks.map(([x, y, w, rx, , , band], i) => {
        const ring = band;
        return (
          <motion.rect
            key={i}
            x={x}
            y={y}
            width={w}
            height={w}
            rx={rx}
            fill={`url(#${uid}q${i})`}
            filter={`url(#${uid}b)`}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            initial={anim ? { opacity: 0, scale: 0.3 } : false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: ring * 0.18 + (i % 15) * 0.025, ease: [0.2, 0.7, 0.2, 1] }}
          />
        );
      })}

      {/* glowing core */}
      <motion.rect
        x={cx - cs * 0.6} y={cy - cs * 0.6} width={cs * 1.2} height={cs * 1.2} rx={cs * 0.3}
        fill={data.glow}
        filter={`url(#${uid}g)`}
        initial={{ opacity: variant === 'dark' ? 0.75 : 0.3 }}
        animate={anim ? { opacity: variant === 'dark' ? [0.45, 0.9, 0.45] : [0.2, 0.45, 0.2] } : undefined}
        transition={anim ? { duration: 3, repeat: Infinity, ease: [0.65, 0, 0.35, 1] } : undefined}
      />
      <motion.rect
        x={CORE_BOX[0]} y={CORE_BOX[1]} width={cs} height={cs} rx={cs * 0.2}
        fill={`url(#${uid}c)`}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        initial={anim ? { opacity: 0, scale: 0.2 } : false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
      />
      <rect x={CORE_BOX[0] + cs * 0.12} y={CORE_BOX[1] + cs * 0.08} width={cs * 0.76} height={cs * 0.18} rx={cs * 0.09} fill="#fff" opacity={0.3} />
    </svg>
  );
}

/** Symbol + "Commit AI" wordmark (no dot). "AI" is brand blue #1D63D8 on light backgrounds, mid blue #4A8AF0 on dark ones. */
export function Logo({ size = 36, variant = 'dark', animated = false, className = '' }: MarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} variant={variant} animated={animated} />
      <span
        className={`font-logo font-bold tracking-tight ${variant === 'dark' ? 'text-white' : 'text-[#0B1F3F]'}`}
        style={{ fontSize: size * 0.56 }}
      >
        Commit <span className={variant === 'dark' ? 'text-[#4A8AF0]' : 'text-[#1D63D8]'}>AI</span>
      </span>
    </span>
  );
}
