import type { Metadata } from "next";
import Link from "next/link";
import { GetInEarly } from "@/components/GetInEarly";
import { Photo } from "@/components/Photo";
import { Page } from "@/components/Page";
import { Mark } from "@/components/Wordmark";

export const metadata: Metadata = {
  title: "Our story", description: "Why we named a hostel company after the beat that lands in the wrong place.", alternates: { canonical: "/story" },
};

const beliefs = [
  ["Leave gaps", "A trip with every hour filled has no room for anyone to walk in. We’d rather suggest one good thing than sell you nine."],
  ["Build the table first", "People don’t become friends in dorms. They become friends over food, while waiting, and while doing the washing up. So that’s where we start."],
  ["Belong to the street", "A hostel that could be anywhere is a waste of somewhere. The neighbours should know us, and like us."],
  ["Affordable isn’t cheap", "Low prices are a design problem. Good light, solid beds and clean bathrooms are decisions, and we intend to make them."],
];

export default function Story() {
  return (
    <Page tone="bottle" opening={
      <div className="wrap pt-10 pb-24 md:pt-20 md:pb-36">
        <h1 className="max-w-[13ch] text-[clamp(3rem,9.4vw,9rem)] leading-[0.88]">The good part lands in between.</h1>
        <div className="mt-14 grid gap-10 md:grid-cols-4">
          <Mark className="w-24 text-nimbu md:w-full md:max-w-52" />
          <div className="grid gap-5 text-xl leading-relaxed md:col-span-3 md:max-w-2xl md:text-2xl">
            <p>Count to four. In music, the off-beat is what lands between the numbers: the clap, the push, the bit that gets people off their chairs. Take it away and everything is still correct. It just isn’t alive.</p>
            <p>Travel works the same way. The plan is the count, and you do need one. But what you remember came in between: the missed bus, the stranger with a spare helmet, the town you’d never heard of.</p>
            <p>Offbeat Backpackers is our attempt to build hostels for that.</p>
          </div>
        </div>
      </div>
    }>
      <div className="grid grid-cols-3 gap-2 bg-bottle md:gap-3" >
        {(["campfire", "arms", "tent"] as const).map((name, i) => <Photo key={name} name={name} className={`aspect-[3/4] w-full md:aspect-[4/3] ${i === 1 ? "translate-y-8" : ""}`} />)}
      </div>
      <section className="band bg-white">
        <div className="wrap">
          <h2 className="title max-w-[14ch]">What we believe a hostel is for</h2>
          <div className="mt-16 grid gap-x-14 gap-y-14 md:grid-cols-2">
            {beliefs.map(([a, b], i) => (
              <div key={a} className={i === 2 ? "md:translate-y-12" : ""}><h3 className="mb-4 border-t-4 border-rani pt-5 text-5xl">{a}</h3><p className="max-w-lg text-lg">{b}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="band bg-sky md:pt-40">
        <div className="wrap grid gap-10 lg:grid-cols-2">
          <h2 className="title max-w-[10ch]">Where we are right now</h2>
          <div className="prose max-w-xl">
            <p>At the beginning. We have a name, an idea and strong opinions about long tables. We don’t have an open hostel, and nothing on this site can be booked.</p>
            <p>We’re telling you early because we’d like the first people through the door to have helped decide where the door is.</p>
            <p>As things become real they’ll show up on the <Link href="/places">places</Link> page, each with an honest label. If something falls through, it’ll say that too.</p>
          </div>
        </div>
      </section>
      <GetInEarly />
    </Page>
  );
}
