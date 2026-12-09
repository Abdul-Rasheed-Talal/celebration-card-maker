import type { Metadata } from "next";
import WatchVideoCard from "@/components/video/WatchVideoCard";

export const metadata: Metadata = {
  title: "You Received an Animated Greeting Card",
  description: "Open and play your personalised animated greeting card on QuickCard.",
  robots: { index: false, follow: false },
};

export default async function WatchPage({
  searchParams,
}: {
  searchParams: Promise<{ d?: string }>;
}) {
  const { d } = await searchParams;
  return <WatchVideoCard encoded={typeof d === "string" ? d : undefined} />;
}
