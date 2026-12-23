import React from 'react';

export interface AmbientLivingArcProps {
  /** Alignment and focal position of the arc */
  variant?: 'center' | 'left' | 'right' | 'top-right' | 'bottom-left' | 'double';
  className?: string;
  glowDelay?: string;
}

export function AmbientLivingArc({
  variant = 'center',
  className = '',
  glowDelay = '0s'
}: AmbientLivingArcProps) {
  // Dual-ring layout for tall sections — unclipped vertically with soft radial feathering so rings flow seamlessly across sections
  if (variant === 'double') {
    return (
      <div
        className={`ambient-living-arc-root pointer-events-none absolute -inset-y-28 inset-x-0 z-0 overflow-visible select-none ${className}`}
        aria-hidden
      >
        {/* Ring 1: Upper Right Flowing Ring */}
        <div className="living-arc-feathered pointer-events-none absolute -top-12 -right-20 sm:-top-20 sm:-right-28 w-[820px] sm:w-[1050px] lg:w-[1280px] aspect-[1024/572] flex items-center justify-center">
          <div
            className="living-aura-glow absolute h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-[#F5C400] blur-3xl opacity-20 pointer-events-none"
            style={{ animationDelay: glowDelay }}
          />
          <img
            src="/assets/motion-arc-bg.webp"
            alt=""
            className="living-arc-motion h-full w-full object-contain pointer-events-none select-none mix-blend-screen opacity-90"
          />
        </div>

        {/* Ring 2: Lower Left Flowing Ring (Reverse drift rhythm) */}
        <div className="living-arc-feathered pointer-events-none absolute -bottom-12 -left-20 sm:-bottom-20 sm:-left-28 w-[820px] sm:w-[1050px] lg:w-[1280px] aspect-[1024/572] flex items-center justify-center">
          <div
            className="living-aura-glow absolute h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-[#FFE873] blur-3xl opacity-20 pointer-events-none"
            style={{ animationDelay: `calc(${glowDelay} - 4s)` }}
          />
          <img
            src="/assets/motion-arc-bg.webp"
            alt=""
            className="living-arc-motion-reverse h-full w-full object-contain pointer-events-none select-none mix-blend-screen opacity-90"
          />
        </div>
      </div>
    );
  }

  // Single-ring layouts — unclipped vertically so arcs bridge across adjacent sections organically
  let positionClasses = 'items-center justify-center';
  let auraPos = 'h-80 w-80 sm:h-[450px] sm:w-[450px]';

  if (variant === 'left') {
    positionClasses = 'items-center justify-start -left-20 sm:-left-32';
  } else if (variant === 'right') {
    positionClasses = 'items-center justify-end -right-20 sm:-right-32';
  } else if (variant === 'top-right') {
    positionClasses = 'items-start justify-end -top-20 -right-20 sm:-top-28 sm:-right-32';
  } else if (variant === 'bottom-left') {
    positionClasses = 'items-end justify-start -bottom-20 -left-20 sm:-bottom-28 sm:-left-32';
  }

  return (
    <div
      className={`ambient-living-arc-root pointer-events-none absolute -inset-y-28 inset-x-0 z-0 flex overflow-visible select-none ${positionClasses} ${className}`}
      aria-hidden
    >
      <div className="living-arc-feathered relative flex items-center justify-center w-[940px] sm:w-[1180px] lg:w-[1400px] max-w-[130vw] aspect-[1024/572]">
        {/* Soft living aura behind the ring */}
        <div
          className={`living-aura-glow absolute rounded-full bg-[#F5C400] blur-3xl opacity-20 pointer-events-none ${auraPos}`}
          style={{ animationDelay: glowDelay }}
        />
        {/* The Golden Arc Ring - Feathered radial mask guarantees zero straight seams */}
        <img
          src="/assets/motion-arc-bg.webp"
          alt=""
          className="living-arc-motion h-full w-full object-contain pointer-events-none select-none mix-blend-screen opacity-90"
        />
      </div>
    </div>
  );
}
