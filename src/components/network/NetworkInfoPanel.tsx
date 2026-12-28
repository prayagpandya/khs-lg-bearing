type NetworkInfoPanelProps = {
  title: string;
  subtitle: string;
  detailLabel: string;
  detailValue: string;
  description: string;
  accentLabel?: string;
};

export function NetworkInfoPanel({ title, subtitle, detailLabel, detailValue, description, accentLabel }: NetworkInfoPanelProps) {
  return (
    <div className="network-info-panel matte-glass-card rounded-[20px] p-6 sm:p-7 lg:p-8">
      <div className="flex items-start justify-between gap-4 border-b border-white/12 pb-5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-signal">
            {detailLabel}
          </p>
          <h3 className="mt-2.5 font-display text-2xl sm:text-[1.85rem] font-semibold uppercase leading-snug tracking-[0.06em] text-steel-50">
            {title}
          </h3>
        </div>
        {accentLabel && (
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-signal/45 bg-signal/10 px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-signal">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {accentLabel}
          </span>
        )}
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
  );
}
