import Link from "next/link";

export function Wordmark() {
  return (
    <Link href="/" className="flex items-baseline gap-2" aria-label="Beyond the Spike home">
      <svg width="26" height="16" viewBox="0 0 26 16" fill="none" aria-hidden="true" className="self-center">
        <circle cx="7" cy="8" r="5.2" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="20" cy="8" r="4.2" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="13.5" cy="8" r="1" fill="currentColor" />
      </svg>
      <span className="font-display text-[23px] leading-none tracking-[-0.02em]">
        Beyond the <span className="italic">Spike</span>
      </span>
    </Link>
  );
}
