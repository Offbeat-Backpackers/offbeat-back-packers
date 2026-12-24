import Link from "next/link";
import { nav, site } from "@/lib/site";
import { Header } from "./Header";
import { Mark, Wordmark } from "./Wordmark";

const tones = {
  rani: "bg-rani text-white", bottle: "bg-bottle text-white", nimbu: "bg-nimbu text-bottle",
  sky: "bg-sky text-bottle", chalk: "bg-chalk text-bottle",
};
export type Tone = keyof typeof tones;

/** One colour owns each screen, so every page opens on its own tone. */
export function Page({ tone, opening, children }: { tone: Tone; opening: React.ReactNode; children?: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-4 focus:text-bottle">Skip to content</a>
      <div className={tones[tone]}><Header /></div>
      <main id="main"><div className={tones[tone]}>{opening}</div>{children}</main>
      <Footer />
    </>
  );
}

function Footer() {
  return (
    <footer className="overflow-hidden bg-bottle text-white">
      <div className="wrap grid gap-12 pt-20 md:grid-cols-4">
        <p className="max-w-xs md:col-span-2">Offbeat Backpackers is a hostel company in the making. We aren’t open and we don’t take bookings yet. Photos are free-licence images from Unsplash, not our hostels or guests.</p>
        <nav aria-label="Footer" className="grid content-start gap-2 font-display text-xl font-semibold md:translate-y-8">
          {nav.map((n) => <Link key={n.href} href={n.href} className="w-fit py-1 hover:underline">{n.label}</Link>)}
        </nav>
        <div className="grid content-start gap-2 font-display text-xl font-semibold">
          <Link href="/#get-in-early" className="w-fit py-1 hover:underline">Get in early</Link>
          <Link href="/privacy" className="w-fit py-1 hover:underline">Privacy</Link>
          {site.social.map((s) => <a key={s.href} href={s.href} className="w-fit py-1 hover:underline">{s.label}</a>)}
          {site.email && <a href={`mailto:${site.email}`} className="w-fit py-1 hover:underline">{site.email}</a>}
        </div>
      </div>
      <div className="wrap mt-16 flex items-start gap-[3vw] pb-[4vw]" aria-hidden>
        <Mark className="mt-[min(3.4vw,3rem)] w-[13vw] max-w-48 shrink-0 text-nimbu" />
        <Wordmark className="whitespace-nowrap text-[min(22vw,20rem)] leading-[0.95] text-chalk" />
      </div>
    </footer>
  );
}
