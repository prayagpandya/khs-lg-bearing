export type NetworkCarouselDot = {
  id: string;
  label: string;
  active: boolean;
  onSelect: () => void;
};

type NetworkInfoPanelProps = {
  title: string;
  subtitle: string;
  detailLabel: string;
  detailValue: string;
  description: string;
  dots?: NetworkCarouselDot[];
};

export function NetworkInfoPanel({ title, subtitle, detailLabel, detailValue, description, dots }: NetworkInfoPanelProps) {
  return (
    <div className="space-y-4">
      <div className="network-info-panel matte-glass-card rounded-[20px] p-6 sm:p-7 lg:p-8">
        <div className="border-b border-white/12 pb-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-signal">
            {detailLabel}
          </p>
          <h3 className="mt-2.5 font-display text-2xl sm:text-[1.85rem] font-semibold uppercase leading-snug tracking-[0.06em] text-steel-50">
            {title}
          </h3>
        </div>

        <div className="mt-5 border-b border-white/10 pb-5">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-steel-400">
            {subtitle}
          </p>
          <p className="mt-2 font-display text-xl sm:text-2xl font-semibold uppercase leading-snug tracking-[0.06em] text-steel-50">
            {detailValue}
          </p>
        </div>

        <p className="mt-5 text-sm sm:text-[15px] leading-relaxed tracking-[0.01em] text-steel-300">
          {description}
        </p>
      </div>

      {dots && dots.length > 0 && (
        <div className="flex items-center justify-center gap-2 pt-1" role="tablist" aria-label="Locations">
          {dots.map((dot) => (
            <button
              key={dot.id}
              type="button"
              role="tab"
              aria-selected={dot.active}
              aria-label={dot.label}
              title={dot.label}
              onClick={dot.onSelect}
              className={`h-2 rounded-full transition-all duration-300 ${
                dot.active
                  ? 'w-7 bg-signal shadow-[0_0_12px_rgba(245,196,0,0.65)]'
                  : 'w-2 bg-white/25 hover:bg-white/45'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
