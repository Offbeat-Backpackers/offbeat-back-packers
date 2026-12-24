import type { Metadata } from "next";
import Link from "next/link";
import { GetInEarly } from "@/components/GetInEarly";
import { HeroBars } from "@/components/HeroBars";
import { Page } from "@/components/Page";
import { Plan } from "@/components/Plan";
import { Landscape, TableScene } from "@/components/scenes";
import { getPosts } from "@/lib/journal";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const day = [
  ["7 am", "Someone is already up", "One person, one cup, no small talk. Mornings are for people who like them."],
  ["1 pm", "The map comes out", "Two strangers find they’re going the same way. Neither was, an hour ago."],
  ["8 pm", "Dinner is at one time", "One pot, one long table. You sit where there’s a gap, and that’s your introduction done."],
  ["11 pm", "Somebody has a guitar", "They know four songs. Quiet hours start soon, and we’ll mean it."],
];
const promises = [
  ["The price you see is the price.", "No surprise fee at the desk for a towel, a locker or the wifi."],
  ["Safe is the starting point.", "Doors that lock, lights that work, and someone awake to help. Travelling alone should never mean being on your own."],
  ["Quiet hours are quiet.", "Good nights need good sleep. We want both under one roof."],
  ["Local means locals get paid.", "The people who know the way should be the ones who earn from showing it."],
];

export default function Home() {
  const [lead, ...rest] = getPosts();
  return (
    <Page tone="rani" opening={
      <div className="wrap pt-4 md:pt-2">
        <h1 className="whitespace-nowrap -ml-[0.04em] text-[16.6vw] leading-[0.8] tracking-[-0.035em] min-[1360px]:text-[14.7rem]">
          Miss <span className="font-stretch-75%">a</span> <span className="font-stretch-125%">beat.</span>
        </h1>
        <div className="mt-5 mb-9 flex flex-col gap-6 md:mt-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-[34rem] text-xl leading-snug md:text-2xl">Offbeat is a new kind of hostel for backpackers, for the part of the trip nobody planned. We’re not open yet. We’re working on it.</p>
          <Link href="#get-in-early" className="btn shrink-0">Get in early</Link>
        </div>
        <HeroBars className="h-[clamp(300px,50vh,560px)]"><Landscape /></HeroBars>
      </div>
    }>
      <section className="band bg-bottle text-white">
        <div className="wrap">
          <h2 className="title mb-14 max-w-[12ch]">Nobody tells stories about the plan.</h2>
          <Plan />
          <p className="mt-12 max-w-xl text-xl md:ml-40">A hostel can’t schedule a good accident. It can leave room for one. <Link href="/story" className="link font-semibold">That’s our whole story</Link>.</p>
        </div>
      </section>

      <section className="band bg-white">
        <div className="wrap">
          <div className="mb-12 grid items-end gap-6 lg:grid-cols-[7fr_5fr]">
            <h2 className="title max-w-[10ch]">Arrive alone. It won’t last.</h2>
            <p className="max-w-lg text-xl">Walking into a room of strangers is the hardest part of travelling solo. So we’re designing the room first. This is the day we have in mind.</p>
          </div>
          <div className="grid gap-x-[clamp(6px,1.2vw,18px)] gap-y-10 grid-cols-2 lg:grid-cols-4">
            {day.map(([time, what, why], i) => (
              <article key={time} className={["", "", "translate-y-6 lg:translate-y-16", ""][i]}>
                <svg viewBox="0 0 300 420" className="block w-full" aria-hidden><g transform="translate(0 -40)"><TableScene i={i} /></g></svg>
                <h3 className="mt-5 text-2xl md:text-3xl"><span className="mb-1 block text-lg font-semibold md:text-xl">{time}</span>{what}</h3>
                <p className="mt-2 pr-2 text-base md:pr-4 md:text-[17px]">{why}</p>
              </article>
            ))}
          </div>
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
          <Link href={`/journal/${lead.slug}`} className="group flex min-h-[440px] flex-col justify-between gap-16 bg-rani p-7 text-white md:p-12">
            <p className="max-w-md text-xl">{lead.summary}</p>
            <h3 className="text-[clamp(2.6rem,5.6vw,5.2rem)] transition-transform duration-300 ease-beat group-hover:translate-y-2">{lead.title}</h3>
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
