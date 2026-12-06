import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Analytics from "@/components/seo/Analytics";
import { getCategories } from "@/lib/api-client";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com"),
  title: {
    default: "Free Personalised Cards | QuickCard",
    template: "%s | QuickCard",
  },
  description: "Make a free personalised card for the moments that matter.",
  applicationName: "QuickCard",
  openGraph: {
    type: "website",
    siteName: "QuickCard",
    title: "Free Personalised Cards | QuickCard",
    description: "Make a free personalised card for the moments that matter.",
    images: [
      {
        url: "/quickcard-social.svg",
        width: 1200,
        height: 630,
        alt: "QuickCard free personalised greeting cards",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Personalised Cards | QuickCard",
    description: "Make a free personalised card for the moments that matter.",
    images: ["/quickcard-social.svg"],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const categories = await getCategories();
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable}`}>
        <Header categories={categories} />
        <main className="site-main">{children}</main>
        <Footer categories={categories} />
        <Analytics />
      </body>
    </html>
  );
}
