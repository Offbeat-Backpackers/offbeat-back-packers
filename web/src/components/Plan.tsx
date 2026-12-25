"use client";
import { useEffect, useRef } from "react";

const plan = [
  ["9 am", "Catch the early bus.", "Missed it. Found breakfast."],
  ["11 am", "See the famous viewpoint.", "Followed a dog to a better one."],
  ["2 pm", "Lunch, 4.6 stars.", "Somebody’s aunt insisted."],
  ["6 pm", "Early night.", "There was a guitar."],
  ["Tuesday", "Leave.", "Friday, maybe."],
];

/** An itinerary that crosses itself out as you read it. */
export function Plan() {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const items = [...(list.current?.children ?? [])] as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { (e.target as HTMLElement).dataset.on = "true"; io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -28% 0px" });
    for (const el of items) { el.classList.add("plan-anim"); io.observe(el); }
    return () => io.disconnect();
  }, []);
  return (
    <ol ref={list} className="font-display">
      {plan.map(([time, was, now]) => (
        <li key={time} className="grid gap-x-8 border-t-2 border-white/30 py-6 md:grid-cols-[8rem_1fr] md:py-8">
          <span className="pt-1 text-xl font-semibold">{time}</span>
          <div className="text-[clamp(1.8rem,4.2vw,3.9rem)] font-extrabold leading-[1.05] tracking-tight">
            <s className="plan-line no-underline">{was}</s>
            <p className="plan-new text-nimbu">{now}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
