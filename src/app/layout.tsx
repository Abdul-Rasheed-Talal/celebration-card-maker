import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono, Great_Vibes, Playfair_Display } from "next/font/google";
import CookieConsent from "@/components/layout/CookieConsent";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import NavigationProgress from "@/components/layout/NavigationProgress";
import Analytics from "@/components/seo/Analytics";
import EventThemeProvider from "@/components/events/EventThemeProvider";
import { eventPrePaintScript } from "@/lib/events";
import { getCategories } from "@/lib/api-client";
import { getSiteUrl, SITE_NAME } from "@/lib/site";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});
const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a",
};

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Free Personalised Greeting Card Maker | QuickCard",
    template: "%s | QuickCard",
  },
  description:
    "Design free personalised greeting cards and animated video cards in 30 seconds. 600+ portrait, square, and widescreen templates across 34 occasions — no watermark, no sign-up.",
  applicationName: SITE_NAME,
  keywords: [
    "free greeting card maker",
    "personalised birthday card",
    "animated birthday video card",
    "free wedding invitation maker",
    "dholki invitation card maker",
    "mehndi invitation card online",
    "animated sorry card link",
    "photo card maker online",
    "free eid mubarak card",
    "ramadan kareem card maker",
    "free ad banner maker",
    "download greeting card hd",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: "/",
    title: "Free Personalised Greeting Card & Video Card Maker | QuickCard",
    description:
      "Choose from 600+ free card and ad banner designs and 26 animated video cards across 34 occasions, fit your photo cleanly, personalise your message, and download in HD with no watermark.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "QuickCard free personalised greeting card maker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Personalised Greeting Card & Video Card Maker | QuickCard",
    description:
      "Make a free personalised greeting card or animated video card with your photo and words in 30 seconds. No watermark, no account needed.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const categories = await getCategories();
  // Pass only slim nav fields (~1 KB vs ~70 KB) to client navigation components
  const navCategories = categories.map(({ slug, name, event }) => ({ slug, name, event }));
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.variable} ${geistMono.variable} ${playfair.variable} ${greatVibes.variable}`}>
        {/* Sets data-event before first paint (accent colours, no flash).
            Only touches attributes React does not manage. */}
        <script dangerouslySetInnerHTML={{ __html: eventPrePaintScript() }} />
        <EventThemeProvider>
        <NavigationProgress />
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <Header categories={navCategories} />
        <main id="main-content" className="site-main">
          {children}
        </main>
        <Footer categories={navCategories} />
        <MobileBottomNav categories={navCategories} />
        <CookieConsent />
        <Analytics />
        </EventThemeProvider>
      </body>
    </html>
  );
}
