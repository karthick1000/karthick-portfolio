import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono, Instrument_Serif, Caveat } from "next/font/google";
import { site } from "@/content/site";
import { assertContent } from "@/content/validate";

// fail the build early, with a readable message, if a content file has a mistake
assertContent();
import { Cursor } from "@/components/Cursor";
import { ModeWave } from "@/components/ModeWave";
import { EasterEggs } from "@/components/EasterEggs";
import { WordmarkLens } from "@/components/WordmarkLens";
import { ContactNote } from "@/components/ContactNote";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--f-display", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap", weight: ["400", "500"] });
const serif = Instrument_Serif({ subsets: ["latin"], variable: "--f-serif", display: "swap", weight: "400", style: "italic" });
// handwriting, only for the notebook notes in read mode, so it isn't preloaded
const hand = Caveat({ subsets: ["latin"], variable: "--f-hand", display: "swap", weight: "500", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.title} · ${site.tagline}`, template: `%s · ${site.title}` },
  description: site.description,
  openGraph: { title: `${site.title} · ${site.tagline}`, siteName: site.title, description: site.description, type: "website", images: ["/og.png"] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#F3F2EE", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${mono.variable} ${serif.variable} ${hand.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');try{var w=sessionStorage.getItem('kp-wave');if(w)document.documentElement.dataset.wave=w}catch(e){}" }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <Cursor />
        <ModeWave />
        <EasterEggs />
        <ContactNote />
        <WordmarkLens />
      </body>
    </html>
  );
}
