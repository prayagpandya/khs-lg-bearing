import { CountUp } from '../ui/CountUp';
import { stats, Stat } from '../../data/company';
import { AmbientLivingArc } from '../ui/AmbientLivingArc';

/** Industrial data dials — high-impact stats with bold white numerals and signal yellow labels. */
export function StatsSection({ combined = false }: { combined?: boolean } = {}) {
  const content = (
    <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-8">
      <div className="matte-glass-card grid divide-y divide-white/10 overflow-hidden rounded-2xl sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {stats.map((stat, i) => {
          const isCenter = i === 1 || i === 2;
          return (
            <Dial
              key={stat.label}
              stat={stat}
              isCenter={isCenter}
            />
          );
        })}
      </div>
    </div>
  );

  if (combined) {
    return (
      <div aria-label="KHS-LG in numbers" className="relative w-full">
        {content}
      </div>
    );
  }

  return (
    <section
      aria-label="KHS-LG in numbers"
      className="relative overflow-visible py-14 lg:py-20"
    >
      {/* Living Ambient Golden Arc Background */}
      <AmbientLivingArc variant="right" glowDelay="-1.5s" />

      <div className="relative z-[2]">
        {content}
      </div>
    </section>
  );
}

function Dial({
  stat,
  isCenter
}: {
  stat: Stat;
  isCenter: boolean;
}) {
  return (
    <div
      className={`group relative overflow-hidden bg-transparent p-5 sm:p-6 lg:p-6 transition-all duration-300 hover:bg-white/[0.04] ${
        isCenter ? 'bg-white/[0.02]' : ''
      }`}
    >
      <div className="min-w-0">
        {/* Compact Stat Number - Crisp White, Balanced Proportion */}
        <p className="font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-bold leading-none text-white tabular-nums drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
          <CountUp value={stat.value} suffix={stat.suffix} />
        </p>

        {/* Main Text - Signature Signal Yellow */}
        <p className="mt-2.5 font-display text-sm sm:text-base font-bold uppercase tracking-[0.12em] text-signal">
          {stat.label}
        </p>
        <p className="mt-1 text-xs sm:text-xs text-steel-400 font-normal leading-relaxed">{stat.note}</p>
      </div>

      <div
        className={`absolute inset-x-0 bottom-0 h-0.5 transition-[width] duration-500 ease-precision bg-signal shadow-[0_0_8px_#F5C400] ${
          isCenter ? 'w-full opacity-70 group-hover:opacity-100' : 'w-0 group-hover:w-full'
        }`}
        aria-hidden
      />
    </div>
  );
}
