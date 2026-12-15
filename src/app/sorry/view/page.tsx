import type { Metadata } from "next";
import { Suspense } from "react";
import SorryViewClient from "./SorryViewClient";

export const metadata: Metadata = {
  title: "You Received a Sorry Card",
  description: "Someone sent you an animated sorry card. Open it — if you can say no.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "You received a sorry card 💌",
    description: "Someone is very sorry. Open it — the No button has other plans.",
    type: "website",
  },
};

export default function SorryViewPage() {
  return (
    <Suspense fallback={null}>
      <SorryViewClient />
    </Suspense>
  );
}
