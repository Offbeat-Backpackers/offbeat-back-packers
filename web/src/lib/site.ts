export const site = {
  name: "Offbeat Backpackers",
  url: "https://offbeatbackpackers.com",
  description:
    "Hostels for people whose best stories start when the plan falls apart. We’re not open yet. Get in early and tell us where to go first.",
  /** Shown in the footer once set. Leave null until the inbox really exists. */
  email: null as string | null,
  /** e.g. [{ label: "Instagram", href: "https://instagram.com/…" }] */
  social: [] as { label: string; href: string }[],
};

export const nav = [
  { href: "/story", label: "Our story" },
  { href: "/places", label: "Places" },
  { href: "/journal", label: "Journal" },
  { href: "/get-in-touch", label: "Get in touch" },
];
