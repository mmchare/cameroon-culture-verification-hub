type BrandMarkProps = {
  className?: string;
  inverse?: boolean;
};

export function BrandMark({ className = "", inverse = false }: BrandMarkProps) {
  const wordmarkColor = inverse ? "text-gold" : "text-primary";
  const separatorColor = inverse ? "text-ink-foreground/70" : "text-gold";
  const locationColor = inverse ? "text-ink-foreground/70" : "text-muted-foreground";

  return (
    <span
      role="img"
      aria-label="UNESCO × ICOM Cameroun"
      className={`inline-flex items-baseline gap-2 whitespace-nowrap ${className}`}
    >
      <span className={`font-display font-semibold tracking-wide ${wordmarkColor}`}>UNESCO</span>
      <span aria-hidden="true" className={`font-light ${separatorColor}`}>
        ×
      </span>
      <span className={`font-display font-semibold tracking-wide ${wordmarkColor}`}>ICOM</span>
      <span className={`ml-1 text-[0.55em] uppercase tracking-[0.2em] ${locationColor}`}>
        Cameroun
      </span>
    </span>
  );
}
