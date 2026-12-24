import type { Metadata } from "next";
import { Page } from "@/components/Page";

export const metadata: Metadata = { title: "Privacy", description: "What we collect, why, and how to have it deleted.", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <Page tone="chalk" opening={
      <div className="wrap pt-10 pb-28 md:pt-20">
        <h1 className="title">Privacy, in plain words</h1>
        <div className="prose mt-12 max-w-[40rem]">
          <h2>What we collect</h2>
          <p>If you sign up for launch news, we keep your email address, the kind of landscape you picked, any place you suggested, and when you signed up.</p>
          <p>If you send us a message, we keep your name, your email address, the topic and what you wrote.</p>
          <h2>Why</h2>
          <p>To send you launch news you asked for, to reply to you, and to help us decide where to open. We don’t sell your details or use them for anything else.</p>
          <h2>Where it lives</h2>
          <p>This site and its database run on Cloudflare, which processes the data for us and may do so outside India. Cloudflare also sees technical details such as your IP address in order to deliver and protect the site. We use your IP address briefly to limit repeated form submissions, and don’t save it with your details.</p>
          <h2>Cookies and visitor numbers</h2>
          <p>We don’t set any advertising or tracking cookies. We use Cloudflare Web Analytics to count visits and see how fast pages load. It doesn’t use cookies.</p>
          <h2>Your choices</h2>
          <p>You can ask to see, correct or delete what we hold, or stop our emails, at any time. Use the <a href="/get-in-touch">contact form</a> and choose “My personal details”. We keep your details until you ask us to delete them or we no longer need them.</p>
          <p>Last updated 24 December 2026.</p>
        </div>
      </div>
    } />
  );
}
