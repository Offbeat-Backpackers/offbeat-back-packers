"use client";
import { useRef } from "react";
import { terrains } from "@/lib/terrain";
import { Photo } from "./Photo";

/** A swipeable row. Picking a tile pre-selects it in the sign-up form. */
export function SceneRail() {
  const rail = useRef<HTMLUListElement>(null);
  const move = (d: number) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <div>
      <div className="wrap mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className="title max-w-[12ch]">Where should we turn up first?</h2>
        <div className="flex gap-2">
          <button type="button" className="btn bg-bottle text-white" aria-label="Previous" onClick={() => move(-1)}>←</button>
          <button type="button" className="btn bg-bottle text-white" aria-label="Next" onClick={() => move(1)}>→</button>
        </div>
      </div>
      <ul ref={rail} className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-14 pt-2 sm:px-8 lg:px-12" tabIndex={0} aria-label="Kinds of places">
        {terrains.map((t, i) => (
          <li key={t.id} className={`w-[72vw] max-w-[340px] shrink-0 snap-start ${i % 3 === 2 ? "translate-y-8" : ""}`}>
            <a href="#get-in-early" onClick={() => window.dispatchEvent(new CustomEvent("terrain", { detail: t.id }))} className="group relative block aspect-[7/9] overflow-hidden">
              <Photo name={t.photo} className="h-full w-full transition-transform duration-500 ease-beat group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-bottle/90 via-transparent to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                <span className="block font-display text-5xl font-extrabold leading-none">{t.label}</span>
                <span className="mt-2 block">{t.line}</span>
                <span className="mt-3 inline-block bg-nimbu px-3 py-1 font-display font-bold text-bottle">Vote for this</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
