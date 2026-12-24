"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { nav } from "@/lib/site";
import { Wordmark } from "./Wordmark";

export function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const current = (href: string) => (path.startsWith(href) ? "page" : undefined);
  const close = () => menu.current?.close();
  return (
    <header className="wrap flex h-20 items-center justify-between">
      <Link href="/" className="text-[2.1rem]"><Wordmark /><span className="sr-only"> Backpackers, home</span></Link>
      <nav aria-label="Main" className="hidden gap-9 font-display text-xl font-semibold md:flex">
        {nav.map((n) => <Link key={n.href} href={n.href} aria-current={current(n.href)} className="py-2 decoration-4 underline-offset-8 hover:underline aria-[current=page]:underline">{n.label}</Link>)}
      </nav>
      <button type="button" className="min-h-11 px-2 font-display text-xl font-bold md:hidden" onClick={() => menu.current?.showModal()}>Menu</button>
      <dialog ref={menu} aria-label="Menu" className="m-0 h-dvh max-h-none w-full max-w-none bg-nimbu p-5 text-bottle">
        <div className="flex h-10 items-center justify-between">
          <Wordmark className="text-[2.1rem]" />
          <button type="button" className="min-h-11 px-2 font-display text-xl font-bold" onClick={close}>Close</button>
        </div>
        <nav aria-label="Menu" className="mt-14 grid gap-5 font-display text-[3.2rem] font-extrabold leading-none tracking-tight">
          {nav.map((n, i) => <Link key={n.href} href={n.href} onClick={close} className={i === 2 ? "ml-10" : ""}>{n.label}</Link>)}
        </nav>
      </dialog>
    </header>
  );
}
