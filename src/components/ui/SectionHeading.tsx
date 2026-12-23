import React from 'react';
import { RevealText, Reveal } from './RevealText';
import { cn } from '../../utils/cn';

export function TechnicalLabel({
  code: _code,
  children: _children,
  className: _className
}: {code?: string;children?: React.ReactNode;className?: string;}) {
  return null;
}

export function SectionHeading({
  code: _code,
  eyebrow: _eyebrow,
  lines,
  body,
  className,
  align = 'left',
  accentLast = true,
  size = 'lg'
}: {code?: string;eyebrow?: string;lines: string[];body?: string;className?: string;align?: 'left' | 'center';accentLast?: boolean;size?: 'md' | 'lg';}) {
  return (
    <div
      className={cn(
        'max-w-3xl',
        align === 'center' && 'mx-auto text-center',
        className
      )}>
      <RevealText
        lines={lines}
        accentLast={accentLast}
        className={cn(
          'font-bold text-steel-50',
          size === 'lg' ?
          'text-[clamp(2.4rem,6vw,5.2rem)]' :
          'text-[clamp(1.9rem,4vw,3.4rem)]'
        )} />
      
      {body &&
      <Reveal delay={0.12}>
          <p
          className={cn(
            'mt-6 max-w-xl text-[15px] leading-relaxed text-steel-100 text-readable-shadow',
            align === 'center' && 'mx-auto'
          )}>
          
            {body}
          </p>
        </Reveal>
      }
    </div>);
}