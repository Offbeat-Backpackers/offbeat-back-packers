import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Page } from "@/components/Page";

export const metadata: Metadata = {
  title: "Get in touch", description: "Say hello, offer us a building, or suggest something we could make together.", alternates: { canonical: "/get-in-touch" },
};
const who = [
  ["You have a building", "An old house, a tired guesthouse, a roof with a view. Tell us where it is and what’s wrong with it."],
  ["You know a place well", "Guides, cooks, drivers, musicians, people who run the good tea stall. We’d like to work with you from the start."],
  ["You make things", "Sign painters, photographers, furniture makers, writers. We’re starting with bare walls."],
];

export default function GetInTouch() {
  return (
    <Page tone="nimbu" opening={
      <div className="wrap grid gap-14 pt-10 pb-24 md:pt-20 md:pb-32 lg:grid-cols-2 lg:gap-20">
        <div>
          <h1 className="max-w-[9ch] text-[clamp(3.2rem,9vw,8.6rem)] leading-[0.86]">Say something.</h1>
          <dl className="mt-14 grid gap-7">
            {who.map(([a, b]) => <div key={a} className="max-w-md border-t-2 border-bottle pt-4"><dt className="font-display text-3xl font-extrabold leading-none">{a}</dt><dd className="mt-2">{b}</dd></div>)}
          </dl>
        </div>
        <div className="lg:pt-16"><ContactForm /></div>
      </div>
    } />
  );
}
