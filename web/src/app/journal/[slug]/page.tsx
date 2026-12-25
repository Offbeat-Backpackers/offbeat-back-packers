import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GetInEarly } from "@/components/GetInEarly";
import { Photo } from "@/components/Photo";
import { Page } from "@/components/Page";
import { formatDate, getPost, getPosts } from "@/lib/journal";
import { site } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => getPosts().map(({ slug }) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title, description: post.summary, alternates: { canonical: `/journal/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.summary, publishedTime: post.date, images: ["/og.png"] },
  };
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const ld = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.summary, datePublished: post.date, author: { "@type": "Organization", name: post.author }, mainEntityOfPage: `${site.url}/journal/${post.slug}` };
  return (
    <Page tone="rani" opening={
      <div className="wrap pt-10 pb-16 md:pt-20 md:pb-24">
        <h1 className="max-w-[14ch] text-[clamp(2.8rem,8vw,7.6rem)] leading-[0.9]">{post.title}</h1>
        <p className="mt-8 max-w-2xl text-xl md:text-2xl">{post.summary}</p>
      </div>
    }>
      <div className="wrap -mb-10 pt-10"><Photo name={post.photo} eager className="aspect-[21/9] min-h-56 w-full" /></div>
      <article className="band wrap grid gap-10 lg:grid-cols-4">
        <p>{post.author}<br />{formatDate(post.date)}<br />{post.minutes} min read</p>
        <div className="lg:col-span-3">
          <div className="prose max-w-[40rem]" dangerouslySetInnerHTML={{ __html: post.html }} />
          <Link href="/journal" className="link mt-14 inline-block font-semibold">More from the journal</Link>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replaceAll("<", "\\u003c") }} />
      </article>
      <GetInEarly />
    </Page>
  );
}
