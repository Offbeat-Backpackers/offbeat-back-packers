import Link from "next/link";
import { Page } from "@/components/Page";

export default function NotFound() {
  return (
    <Page tone="rani" opening={
      <div className="wrap pt-16 pb-32 md:pt-28">
        <h1 className="max-w-[9ch] text-[clamp(3.4rem,12vw,12rem)] leading-[0.86]">Wrong turn. Nice one.</h1>
        <p className="mt-10 max-w-lg text-2xl">This page doesn’t exist. Some of the best places start like that, but this isn’t one of them.</p>
        <Link href="/" className="btn mt-10">Back to the road</Link>
      </div>
    } />
  );
}
