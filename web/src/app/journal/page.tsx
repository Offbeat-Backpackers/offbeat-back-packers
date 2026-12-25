import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { Page } from "@/components/Page";
import { formatDate, getPosts } from "@/lib/journal";

export const metadata: Metadata = {
  title: "Journal", description: "Notes on travelling alone, changing plans and building a hostel from nothing.", alternates: { canonical: "/journal" },
};
const tones = ["bg-rani text-white", "bg-sky", "bg-nimbu", "bg-bottle text-white"];

export default function Journal() {
  return (
    <Page tone="chalk" opening={
      <div className="wrap pt-10 pb-16 md:pt-20">
        <h1 className="text-[clamp(3.4rem,13vw,13rem)] leading-[0.82]">Jour<span className="inline-block translate-y-[0.14em] text-rani">n</span>al</h1>
        <p className="mt-12 max-w-xl text-xl md:text-2xl">Notes on travelling alone, changing plans and building a hostel from nothing.</p>
      </div>
    }>
      {getPosts().map((p, i) => (
        <Link key={p.slug} href={`/journal/${p.slug}`} className={`group block ${tones[i % tones.length]}`}>
          <article className="wrap grid gap-6 py-16 md:grid-cols-[5fr_7fr] md:items-center md:py-24">
            <div className={`overflow-hidden border-8 border-white shadow-xl ${i % 2 ? "rotate-2" : "-rotate-2"}`}><Photo name={p.photo} decorative className="aspect-[4/3] w-full transition-transform duration-500 ease-beat group-hover:scale-105" /></div>
            <div>
            <h2 className="title max-w-[14ch] transition-transform duration-300 ease-beat group-hover:translate-x-3">{p.title}</h2>
            <p className="mt-5 text-xl">{p.summary}</p><p className="mt-4">{formatDate(p.date)}, {p.minutes} min read</p>
            </div>
          </article>
        </Link>
      ))}
    </Page>
  );
}
