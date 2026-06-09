import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Serif, Space_Mono } from "next/font/google";
import { Embers } from "@/components/Embers";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono-space",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://roast-spotify-eta.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "RoastSpotify — get your music taste absolutely cooked",
  description:
    "Paste your top artists. Get absolutely cooked. A brutally funny verdict on your music taste in seconds. Pure dopamine.",
  keywords: ["spotify roast", "music taste", "roast my spotify", "spotify wrapped", "roast"],
  authors: [{ name: "platret" }],
  openGraph: {
    title: "RoastSpotify — get your music taste absolutely cooked",
    description: "Paste your top artists. Get absolutely cooked. Pure dopamine.",
    url: SITE_URL,
    siteName: "RoastSpotify",
    type: "website",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "RoastSpotify" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "RoastSpotify — get your music taste absolutely cooked",
    description: "Paste your top artists. Get absolutely cooked. Pure dopamine.",
    images: ["/api/og"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${instrument.variable} ${spaceMono.variable}`}>
      <body>
        <Embers />
        <div className="grain" aria-hidden />
        {children}
      </body>
    </html>
  );
}
