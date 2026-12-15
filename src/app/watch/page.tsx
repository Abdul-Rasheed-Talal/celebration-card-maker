import type { Metadata } from "next";
import { Suspense } from "react";
import WatchClient from "./WatchClient";

export const metadata: Metadata = {
  title: "You Received an Animated Greeting Card",
  description: "Open and play your personalised animated greeting card on QuickCard.",
  robots: { index: false, follow: false },
};

export default function WatchPage() {
  return (
    <Suspense fallback={null}>
      <WatchClient />
    </Suspense>
  );
}
