"use client";

import { useSearchParams } from "next/navigation";
import WatchVideoCard from "@/components/video/WatchVideoCard";

export default function WatchClient() {
  const searchParams = useSearchParams();
  const d = searchParams.get("d");
  return <WatchVideoCard encoded={d ?? undefined} />;
}
