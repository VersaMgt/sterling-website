import type { Metadata, Viewport } from "next";
import { Geist_Mono, Manrope } from "next/font/google";
import localFont from "next/font/local";
import { MotionFeatures } from "@/components/ui/MotionFeatures";
import { site } from "@/content/site";
import "./globals.css";

// Demo cut: letters, comma and full stop only. Replace with the licensed font before launch.
const ragonte = localFont({
  src: "../fonts/ragonte-demo-regular.woff2",
  weight: "400",
  variable: "--font-ragonte",
});

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const { title, shareTitle, description } = site.meta;
const url = process.env.PAGES_URL ?? site.url;

// The sharing image and icons are picked up from the files next to this one.
export const metadata: Metadata = {
  metadataBase: new URL("/", url),
  title: { default: title, template: `%s | ${site.fullName}` },
  description,
  applicationName: site.fullName,
  openGraph: {
    type: "website",
    url,
    locale: "en_GB",
    siteName: site.fullName,
    title: shareTitle,
    description,
  },
  twitter: { card: "summary_large_image", title: shareTitle, description },
};

export const viewport: Viewport = {
  themeColor: "#0d2128",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      className={`${ragonte.variable} ${manrope.variable} ${geistMono.variable} antialiased`}
    >
      <body className="font-sans">
        <MotionFeatures>{children}</MotionFeatures>
      </body>
    </html>
  );
}
