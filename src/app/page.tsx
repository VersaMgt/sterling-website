import type { Metadata } from "next";
import { EdgeBlur } from "@/components/effects/EdgeBlur";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Contact } from "@/components/sections/Contact";
import { Delivery } from "@/components/sections/Delivery";
import { HeroDive } from "@/components/sections/HeroDive";
import { Strategy } from "@/components/sections/Strategy";
import { structuredData } from "@/content/structuredData";

const live: Metadata = {
  alternates: { canonical: "/" },
  // Lets search results show a large image and as much text as they like.
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

/** The GitHub Pages preview stays out of search results. */
export const metadata: Metadata = process.env.PAGES_URL
  ? { robots: { index: false, follow: false } }
  : live;

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      {/* Safari on iPhone tints its toolbar with this colour until the page scrolls. */}
      <main className="bg-coal">
        <HeroDive />
        {/* Same colour as the sections, so no dark line shows between them. */}
        <div className="bg-white tablet:bg-cloud">
          <Strategy />
          <Delivery />
          <Contact />
        </div>
      </main>
      <Footer />
      <EdgeBlur />
    </>
  );
}
