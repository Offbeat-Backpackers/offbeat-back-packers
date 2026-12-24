"use client";
import Link from "next/link";
import { Honeypot } from "./Honeypot";
import { useForm } from "./useForm";

const topics = [
  ["hello", "Just saying hello"], ["partnership", "Working together"], ["property", "I have a building"], ["press", "Press"], ["privacy", "My personal details"],
];

export function ContactForm() {
  const { state, onSubmit, sending } = useForm("/api/contact");
  if (state.status === "done")
    return <p role="status" className="border-t-4 border-bottle pt-6 font-display text-4xl font-extrabold leading-none">Got it. A person will read this and write back.</p>;
  return (
    <form onSubmit={onSubmit} className="relative grid gap-5">
      <Honeypot />
      <label className="grid gap-1.5 font-semibold">Your name<input className="field font-normal" name="name" required maxLength={100} autoComplete="name" /></label>
      <label className="grid gap-1.5 font-semibold">Your email<input className="field font-normal" type="email" name="email" required maxLength={254} autoComplete="email" /></label>
      <label className="grid gap-1.5 font-semibold">What’s it about?
        <select className="field font-normal" name="topic">{topics.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </label>
      <label className="grid gap-1.5 font-semibold">Your message<textarea className="field font-normal" name="message" rows={6} required minLength={10} maxLength={4000} /></label>
      <button className="btn w-full bg-rani text-white sm:w-fit" disabled={sending}>{sending ? "Sending" : "Send it"}</button>
      <p role="alert" className="font-semibold empty:hidden">{state.status === "error" ? state.message : ""}</p>
      <p className="text-[15px]">We use this only to reply to you. <Link className="link" href="/privacy">Privacy</Link>.</p>
    </form>
  );
}
