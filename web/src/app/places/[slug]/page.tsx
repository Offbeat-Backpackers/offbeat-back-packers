import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GetInEarly } from "@/components/GetInEarly";
import { Page } from "@/components/Page";
import { Photo } from "@/components/Photo";
import { terrains } from "@/lib/terrain";
import { allPlaces, statuses, statusOf } from "@/lib/places";

export const dynamicParams = false;
export const generateStaticParams = () => allPlaces.map(({ slug }) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const place = allPlaces.find((p) => p.slug === slug);
  if (!place) return {};
  return { title: place.name, description: place.summary, alternates: { canonical: `/places/${slug}` }, ...(place.specimen && { robots: { index: false } }) };
}

export default async function PlacePage({ params }: Props) {
  const { slug } = await params;
  const place = allPlaces.find((p) => p.slug === slug);
  if (!place) notFound();
  const status = statusOf(place);
  const reached = statuses.indexOf(status);
  const open = place.status === "open";
  return (
    <Page tone="chalk" opening={
      <>
        {place.specimen && <p className="bg-rani text-white"><span className="wrap block py-3 font-semibold">This is an example. The place isn’t real, and there’s no hostel here.</span></p>}
        <div className="wrap grid gap-10 pt-10 pb-24 lg:grid-cols-[7fr_5fr] lg:gap-20">
          <div>
            <p className="text-xl">{place.region}</p>
            <h1 className="mt-3 text-[clamp(3rem,8.4vw,8rem)] leading-[0.88]">{place.name}</h1>
            <p className="mt-8 max-w-xl text-2xl leading-snug">{place.summary}</p>
            <ol className="mt-12 grid max-w-xl grid-cols-4 gap-2" aria-label="Progress">
              {statuses.map((s, i) => (
                <li key={s.id} aria-current={i === reached ? "step" : undefined} className={`border-t-8 pt-2 font-display text-base font-bold sm:text-xl ${i <= reached ? "border-rani" : "border-bottle/20"} ${i === reached ? "translate-y-3" : ""}`}>{s.label}</li>
              ))}
            </ol>
            <p className="mt-10 max-w-md text-lg">{status.meaning}</p>
            {open && place.bookingUrl && <a className="btn mt-8 bg-rani text-white" href={place.bookingUrl}>Book a bed</a>}
          </div>
          <Photo name={terrains.find((t) => t.id === place.terrain)!.photo} className="aspect-[3/4] w-full max-w-lg rotate-2 justify-self-end border-8 border-white shadow-xl" />
        </div>
      </>
    }>
      <section className="band bg-white">
        <div className="wrap grid gap-14 lg:grid-cols-[7fr_5fr] lg:gap-20">
          <div className="prose max-w-2xl">{place.story.map((t) => <p key={t}>{t}</p>)}</div>
          <div className="grid content-start gap-9">
            {([[open ? "In the building" : "What we hope to have", place.amenities], [open ? "Things to do" : "What there is to do", place.experiences], ["Getting there", [place.gettingThere]]] as const).map(([t, items]) => (
              <div key={t} className="border-t-2 border-bottle pt-4"><h2 className="text-3xl">{t}</h2><ul className="mt-3 grid gap-1.5">{items.map((x) => <li key={x}>{x}</li>)}</ul></div>
            ))}
            <Link className="link w-fit font-semibold" href="/places">All places</Link>
          </div>
        </div>
      </section>
      {!open && <GetInEarly />}
    </Page>
  );
}
