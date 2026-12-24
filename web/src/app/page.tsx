import type { Metadata } from "next";
import Link from "next/link";
import { GetInEarly } from "@/components/GetInEarly";
import { Hero } from "@/components/Hero";
import { Photo } from "@/components/Photo";
import { SceneRail } from "@/components/Scenes";
import { Tickers } from "@/components/Ticker";
import { Page } from "@/components/Page";
import { Plan } from "@/components/Plan";
import { getPosts } from "@/lib/journal";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const day = [
  ["7 am", "Someone is already up", "One cup, no small talk, a very good view.", "tent", "-rotate-3"],
  ["1 pm", "The map comes out", "Two strangers find they’re going the same way.", "trail", "rotate-2 lg:translate-y-8"],
  ["8 pm", "Dinner is at one time", "One long table. Sit where there’s a gap.", "thali", "-rotate-1 lg:translate-y-16"],
  ["11 pm", "Somebody starts a fire", "Four songs, on repeat. Then quiet hours.", "campfire", "rotate-3"],
] as const;
const plans = [
  ["Cold water", "rafting", "md:col-span-7 md:row-span-2 min-h-[320px]"],
  ["Long walks", "hikers", "md:col-span-5 min-h-[240px]"],
  ["Rooftop nights", "party", "md:col-span-5 min-h-[240px]"],
  ["Road trips", "van", "md:col-span-4 min-h-[240px]"],
  ["Sunset spots", "peaks", "md:col-span-4 min-h-[240px]"],
  ["New people", "laugh", "md:col-span-4 min-h-[240px]"],
] as const;
const promises = [
  ["The price you see is the price.", "No surprise fee at the desk for a towel, a locker or the wifi."],
  ["Safe is the starting point.", "Doors that lock, lights that work, and someone awake to help. Travelling alone should never mean being on your own."],
  ["Quiet hours are quiet.", "Good nights need good sleep. We want both under one roof."],
  ["Local means locals get paid.", "The people who know the way should be the ones who earn from showing it."],
];

export default function Home() {
  const [lead, ...rest] = getPosts();
  return (
    <Page tone="bottle" opening={<Hero />}>
      <Tickers />

      <section className="band overflow-hidden bg-sky">
        <SceneRail />
      </section>

      <section className="band bg-rani text-white">
        <div className="wrap">
          <div className="mb-16 grid items-end gap-6 lg:grid-cols-[7fr_5fr]">
            <h2 className="title max-w-[10ch]">Arrive alone. It won’t last.</h2>
            <p className="max-w-lg text-xl">Walking into a room of strangers is the hardest part of travelling solo. So we’re designing the room first. This is the day we have in mind.</p>
          </div>
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4 lg:pb-16">
            {day.map(([time, what, why, photo, tilt]) => (
              <article key={time} className={`snap-card tape relative ${tilt}`}>
                <Photo name={photo} className="aspect-square w-full" />
                <h3 className="mt-4 text-3xl"><span className="mb-1 block text-xl text-rani">{time}</span>{what}</h3>
                <p className="mt-2">{why}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band bg-white">
        <div className="wrap">
          <h2 className="title mb-4 max-w-[14ch]">Things we can’t wait to do with you.</h2>
          <p className="mb-10 max-w-xl text-lg">These are plans, not listings. Nothing here can be booked yet.</p>
          <ul className="grid gap-3 md:grid-cols-12 md:gap-4">
            {plans.map(([label, photo, span], i) => (
              <li key={label} className={`group relative overflow-hidden ${span}`}>
                <Photo name={photo} className={`absolute inset-0 h-full w-full transition-transform duration-500 ease-beat group-hover:scale-110 ${photo === "laugh" ? "object-top" : ""}`} />
                <span className={`sticker absolute bottom-4 left-4 ${["bg-nimbu -rotate-3", "bg-rani text-white rotate-2", "bg-white -rotate-2"][i % 3]}`}>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band bg-bottle text-white">
        <div className="wrap">
          <h2 className="title mb-14 max-w-[12ch]">Nobody tells stories about the plan.</h2>
          <Plan />
          <p className="mt-12 max-w-xl text-xl md:ml-40">A hostel can’t schedule a good accident. It can leave room for one. <Link href="/story" className="link font-semibold">That’s our whole story</Link>.</p>
        </div>
      </section>

      <section className="band bg-sky lg:pt-40">
        <div className="wrap">
          <h2 className="title max-w-[14ch]">Hold us to this when we open.</h2>
          <ul className="mt-14">
            {promises.map(([a, b], i) => (
              <li key={a} className={`grid gap-3 border-t-2 border-bottle py-7 md:grid-cols-[7fr_5fr] md:gap-12 ${i === 2 ? "md:ml-16 md:bg-bottle md:px-8 md:text-white lg:ml-28" : ""}`}>
                <h3 className="text-[clamp(1.9rem,3.6vw,3.2rem)]">{a}</h3><p className="max-w-md text-lg">{b}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="wrap grid gap-14 lg:grid-cols-[7fr_5fr] lg:gap-20">
          <Link href={`/journal/${lead.slug}`} className="group relative flex min-h-[440px] flex-col justify-between gap-16 overflow-hidden bg-rani p-7 text-white md:p-12">
            <Photo name={lead.photo} decorative className="absolute inset-0 h-full w-full transition-transform duration-500 ease-beat group-hover:scale-105" />
            <span className="absolute inset-0 bg-bottle/60" />
            <p className="relative max-w-md text-xl">{lead.summary}</p>
            <h3 className="relative text-[clamp(2.6rem,5.6vw,5.2rem)] transition-transform duration-300 ease-beat group-hover:translate-y-2">{lead.title}</h3>
          </Link>
          <div className="flex flex-col justify-between gap-10">
            <h2 className="text-4xl">From the journal</h2>
            {rest.slice(0, 2).map((p) => (
              <Link key={p.slug} href={`/journal/${p.slug}`} className="group border-t-2 border-bottle pt-5">
                <h3 className="text-4xl decoration-4 underline-offset-4 group-hover:underline">{p.title}</h3><p className="mt-3 max-w-md">{p.summary}</p>
              </Link>
            ))}
            <Link href="/journal" className="link w-fit text-lg font-semibold">Read everything</Link>
          </div>
        </div>
      </section>
      <GetInEarly />
    </Page>
  );
}
