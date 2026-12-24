/** The name keeps time. The b doesn't. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-block font-display font-extrabold leading-none tracking-[-0.03em] ${className}`}>
      <span className="sr-only">Offbeat</span>
      <span aria-hidden>off<span className="inline-block translate-y-[0.16em]">b</span>eat</span>
    </span>
  );
}
export function Mark({ className = "", off = 2 }: { className?: string; off?: number }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden fill="currentColor">
      {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 27} y={i === off ? 22 : 0} width="19" height="78" />)}
    </svg>
  );
}
