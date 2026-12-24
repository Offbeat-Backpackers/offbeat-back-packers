"use client";
import { useState } from "react";

/** One wide scene seen through four windows. Tap a window and it takes the off-beat. */
export function HeroBars({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [off, setOff] = useState(2);
  return (
    <div className={`bars bars-intro ${className}`}>
      <svg width="0" height="0" className="absolute" aria-hidden><symbol id="landscape" viewBox="0 0 1200 540">{children}</symbol></svg>
      {[0, 1, 2, 3].map((i) => (
        <button key={i} type="button" className="bar" data-off={off === i} aria-pressed={off === i}
          aria-label={`Drop window ${i + 1} of 4`} style={{ "--i": i } as React.CSSProperties} onClick={() => setOff(i)}>
          <svg viewBox={`${i * 300} 0 300 540`} preserveAspectRatio="xMidYMax slice" aria-hidden><use href="#landscape" width="1200" height="540" /></svg>
        </button>
      ))}
    </div>
  );
}
