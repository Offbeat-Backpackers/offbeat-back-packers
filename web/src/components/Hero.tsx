"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Photo, type PhotoName } from "./Photo";

const reel: PhotoName[] = ["trail", "arms", "party"];

/** One photo across four slats. Every few beats, each slat changes, and the third one stays off the line. */
export function Hero() {
  const [n, setN] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.toggleAttribute("data-paused", paused);
    if (paused || still) return;
    const t = setInterval(() => { setReady(true); setN((x) => x + 1); }, 4200);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <div className="relative h-[calc(100svh-5rem)] min-h-[560px] max-h-[900px] overflow-hidden">
      <div className="absolute inset-0 grid grid-cols-4 gap-1.5 md:gap-3" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`relative overflow-hidden ${i === 2 ? "translate-y-8 md:translate-y-12" : ""}`}>
            <div className="absolute inset-y-0 w-[calc(400%+1.125rem)] md:w-[calc(400%+2.25rem)]" style={{ left: `calc(${-i} * (100% + var(--slat-gap)))` }}>
              {reel.map((name, k) => (ready || k === 0) && (
                <div key={name} className="absolute inset-0 transition-[opacity,transform] duration-700 ease-beat"
                  style={{ opacity: n % reel.length === k ? 1 : 0, transform: n % reel.length === k ? "none" : "translateY(5%)", transitionDelay: `${i * 140}ms` }}>
                  <Photo name={name} eager={k === 0} decorative className="h-full w-full" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-bottle via-bottle/35 to-transparent" />

      <p className="sticker absolute left-4 top-5 -rotate-6 bg-rani text-white md:left-12 md:top-10">Not open yet. Cooking.</p>
      <p className="sticker absolute right-4 top-20 rotate-[5deg] bg-nimbu text-bottle md:right-16 md:top-16">For people who miss buses</p>

      <div className="wrap absolute inset-x-0 bottom-0 pb-8 text-white md:pb-12">
        <h1 className="whitespace-nowrap text-[16.6vw] leading-[0.8] tracking-[-0.035em] min-[1360px]:text-[14.7rem]">
          Miss <span className="font-stretch-75%">a</span> <span className="font-stretch-125% text-nimbu">beat.</span>
        </h1>
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <p className="max-w-[34rem] text-lg leading-snug md:text-2xl">Hostels for the part of the trip nobody planned: long tables, late fires and people you hadn’t met at lunch.</p>
          <div className="flex gap-3">
            <Link href="#get-in-early" className="btn">Get in early</Link>
            <button type="button" className="btn bg-white motion-reduce:hidden" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>{paused ? "Play" : "Pause"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
