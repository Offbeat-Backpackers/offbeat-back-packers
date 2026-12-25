import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/journal";
import { places } from "@/lib/places";
import { nav, site } from "@/lib/site";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", ...nav.map((n) => n.href), "/privacy"].map((p) => ({ url: site.url + p })),
    ...places.map((p) => ({ url: `${site.url}/places/${p.slug}` })),
    ...getPosts().map((p) => ({ url: `${site.url}/journal/${p.slug}`, lastModified: p.date })),
  ];
}
