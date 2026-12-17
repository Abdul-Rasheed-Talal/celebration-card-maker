"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  SORRY_DEMO_PAYLOAD,
  decodeSorryPayload,
} from "@/lib/interactive-card";
import SorryExperience from "@/components/interactive/SorryExperience";

export default function SorryViewClient() {
  useEffect(() => {
    document.body.classList.add("ic-view-active");
    return () => document.body.classList.remove("ic-view-active");
  }, []);
  const params = useSearchParams();
  const demo = params.get("demo") === "1";
  const encoded = params.get("d") ?? "";
  const payload = demo ? SORRY_DEMO_PAYLOAD : decodeSorryPayload(encoded);

  if (!payload) {
    return (
      <div className="ic-shell ic-shell-fallback">
        <div className="ic-card ic-fallback">
          <p className="ic-eyebrow">Oops</p>
          <h1>This sorry link looks broken</h1>
          <p>
            The link may have been cut off while copying. Ask the sender to share it again — or
            turn the tables and send one of your own.
          </p>
          <Link href="/sorry" className="ic-btn ic-btn-yes">
            Create your own sorry card
          </Link>
        </div>
      </div>
    );
  }

  return <SorryExperience payload={payload} />;
}
