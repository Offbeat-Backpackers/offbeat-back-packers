import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { photos, type PhotoName } from "@/components/Photo";

const dir = path.join(process.cwd(), "content/journal");

export interface Post {
  slug: string;
  title: string;
  summary: string;
  date: string;
  author: string;
  minutes: number;
  photo: PhotoName;
  html: string;
}

/** Every .md file in content/journal is a post. Its filename is its address. */
export function getPosts(): Post[] {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
      for (const key of ["title", "summary", "date", "author", "photo"])
        if (typeof data[key] !== "string") throw new Error(`${file}: "${key}" is missing, or needs quotes`);
      if (!(data.photo in photos)) throw new Error(`${file}: no photo called "${data.photo}"`);
      return {
        slug: file.replace(/\.md$/, ""),
        title: data.title,
        summary: data.summary,
        date: data.date,
        author: data.author,
        photo: data.photo as PhotoName,
        minutes: Math.max(1, Math.round(content.split(/\s+/).length / 220)),
        html: marked.parse(content, { async: false }),
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
export const getPost = (slug: string) => getPosts().find((p) => p.slug === slug);
export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
