import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { siteConfig } from "@/site.config";
import "./globals.css";

// Display face: headings, buttons, prices. Self-hosted by next/font at build time.
const figtree = Figtree({ subsets: ["latin"], weight: "variable", variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name}: used cars, plainly described`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: { siteName: siteConfig.name, locale: siteConfig.locale.replace("-", "_"), type: "website" },
};

// colorScheme "only light" emits <meta name="color-scheme" content="only light">: opts out of forced dark mode on phones.
export const viewport: Viewport = { colorScheme: "only light", themeColor: "#ffffff", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={siteConfig.locale} dir={siteConfig.dir} className={figtree.variable}>
      <body>{children}</body>
    </html>
  );
}
