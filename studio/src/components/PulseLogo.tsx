export function PulseLogo({
  size = 28,
  dark = true,
}: {
  size?: number;
  dark?: boolean;
}) {
  const primary = dark ? '#FAF8F5' : '#140E24';
  const accent = dark ? '#A78BFA' : '#7C3AED';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="13" y="24" width="7.5" height="22" rx="3.75" fill={primary} />
      <rect x="25" y="13" width="7.5" height="38" rx="3.75" fill={primary} />
      <rect x="37" y="21" width="7.5" height="26" rx="3.75" fill={accent} />
      <circle cx="51" cy="16" r="4.5" fill={accent} />
    </svg>
  );
}

export function Wordmark({
  dark = true,
  className = '',
}: {
  dark?: boolean;
  className?: string;
}) {
  const primary = dark ? 'text-[#FAF8F5]' : 'text-[#140E24]';
  const accent = dark ? 'text-[#A78BFA]' : 'text-[#7C3AED]';
  return (
    <span
      className={`inline-flex items-baseline font-sans font-extrabold tracking-[-0.04em] leading-none ${primary} ${className}`}
    >
      uncompiled
      <span className={`mx-[1px] ${accent}`}>.</span>
      <span className={`font-serif italic font-normal text-[1.12em] tracking-[-0.01em] ${accent}`}>
        om
      </span>
    </span>
  );
}
