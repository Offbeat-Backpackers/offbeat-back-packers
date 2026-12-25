import type { Metadata, Viewport } from "next";
import { Anek_Latin, Hanken_Grotesk } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const anek = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anek" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Offbeat Backpackers | Hostels for when the plan changes", template: "%s | Offbeat Backpackers" },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_IN", images: [{ url: "/og.png", width: 1200, height: 630, alt: "Miss a beat. Offbeat Backpackers." }] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};
export const viewport: Viewport = { themeColor: "#d4106c" };

const organisation = { "@context": "https://schema.org", "@type": "Organization", name: site.name, url: site.url, logo: `${site.url}/icon.svg`, description: site.description };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${anek.variable} ${hanken.variable}`}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation) }} />
      </body>
    </html>
  );
}
