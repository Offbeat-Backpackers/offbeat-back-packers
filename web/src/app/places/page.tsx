import type { Metadata } from "next";
import Link from "next/link";
import { GetInEarly } from "@/components/GetInEarly";
import { Page } from "@/components/Page";
import { Mark } from "@/components/Wordmark";
import { places, statuses, statusOf } from "@/lib/places";

export const metadata: Metadata = {
  title: "Places", description: "Where Offbeat might open, and how close each place really is.", alternates: { canonical: "/places" },
};

export default function Places() {
  return (
    <Page tone="sky" opening={
      <div className="wrap pt-10 pb-24 md:pt-20 md:pb-32">
        <h1 className="max-w-[11ch] text-[clamp(3rem,10vw,9.5rem)] leading-[0.88]">{places.length ? "Where we’re headed." : "Nowhere yet. Good."}</h1>
        <p className="mt-10 max-w-2xl text-xl md:text-2xl">
          {places.length ? "Every place below carries the stage it’s really at. Only the ones marked Open are open." : "We haven’t announced a single place yet. This is the best time to have an opinion."}
        </p>
      </div>
    }>
      {places.length > 0 && (
        <section className="band bg-white">
          <ul className="wrap">
            {places.map((p) => (
              <li key={p.slug} className="border-t-2 border-bottle">
                <Link href={`/places/${p.slug}`} className="group grid items-baseline gap-2 py-8 md:grid-cols-[7fr_3fr_2fr]">
                  <h2 className="title decoration-8 underline-offset-8 group-hover:underline">{p.name}</h2>
                  <span className="text-lg">{p.region}</span>
                  <span className={`w-fit px-3 py-1 font-display text-xl font-bold ${p.status === "open" ? "bg-rani text-white" : "bg-nimbu"}`}>{statusOf(p).label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="band bg-bottle text-white">
        <div className="wrap">
          <h2 className="title max-w-[15ch]">Four stages. No pretending.</h2>
          <ol className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {statuses.map((s, i) => (
              <li key={s.id}><Mark off={i} className="mb-6 w-24 text-nimbu" /><h3 className="text-4xl">{s.label}</h3><p className="mt-3 max-w-64">{s.meaning}</p></li>
            ))}
          </ol>
          <p className="mt-16 text-lg"><Link className="link font-semibold" href="/places/nowhere-in-particular">See an example page</Link> for a place we made up.</p>
        </div>
      </section>
      <GetInEarly />
    </Page>
  );
}
