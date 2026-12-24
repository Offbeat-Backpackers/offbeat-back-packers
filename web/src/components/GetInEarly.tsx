"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { terrains, type Terrain } from "@/lib/terrain";
import { Honeypot } from "./Honeypot";
import { Photo } from "./Photo";
import { useForm } from "./useForm";

/** The main conversion: pick a kind of place by dropping its window, then sign up. */
export function GetInEarly() {
  const [terrain, setTerrain] = useState<Terrain>("river");
  const { state, onSubmit, sending } = useForm("/api/subscribe");
  useEffect(() => {
    const pick = (e: Event) => setTerrain((e as CustomEvent<Terrain>).detail);
    window.addEventListener("terrain", pick);
    return () => window.removeEventListener("terrain", pick);
  }, []);
  return (
    <section id="get-in-early" className="band bg-nimbu text-bottle">
      <form onSubmit={onSubmit} className="wrap grid gap-12 lg:grid-cols-[7fr_5fr] lg:gap-20">
        <fieldset className="min-w-0">
          <legend className="mb-6 font-display text-2xl font-bold">First: where would you rather wake up?</legend>
          <div className="bars h-[clamp(300px,42vw,580px)]">
            {terrains.map((t) => (
              <label key={t.id} className="bar relative cursor-pointer has-focus-visible:outline-4 has-focus-visible:-outline-offset-4 has-focus-visible:outline-white" data-off={terrain === t.id}>
                <input type="radio" name="terrain" value={t.id} checked={terrain === t.id} onChange={() => setTerrain(t.id)} className="sr-only" />
                <Photo name={t.photo} decorative className="h-full w-full" />
                <span className={`absolute inset-x-0 bottom-0 px-2 py-2 text-center font-display text-lg font-bold md:text-2xl ${terrain === t.id ? "bg-bottle text-white" : "bg-chalk"}`}>{t.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="relative self-end">
          <h2 className="title">We’re not open yet. Get in early.</h2>
          {state.status === "done" ? (
            <p role="status" className="mt-8 border-t-4 border-bottle pt-6 text-xl">You’re in. We’ll write when there’s something real to tell you, and not before.</p>
          ) : (
            <div className="mt-7 grid gap-5">
              <p className="text-lg">You’ll hear first when we choose a place, and when the first door opens. We’ll only write when there’s news.</p>
              <Honeypot />
              <label className="grid gap-1.5 font-semibold">Your email<input className="field font-normal" type="email" name="email" required maxLength={254} autoComplete="email" /></label>
              <label className="grid gap-1.5 font-semibold">Somewhere we should look at (optional)<input className="field font-normal" name="suggestion" maxLength={200} placeholder="A town, a valley, a bus stop" /></label>
              <button className="btn w-full bg-rani text-white sm:w-fit" disabled={sending}>{sending ? "Sending" : "Get in early"}</button>
              <p role="alert" className="font-semibold empty:hidden">{state.status === "error" ? state.message : ""}</p>
              <p className="text-[15px]">By signing up you agree to get launch emails from us. Read <Link className="link" href="/privacy">how we handle your details</Link>.</p>
            </div>
          )}
        </div>
      </form>
    </section>
  );
}
