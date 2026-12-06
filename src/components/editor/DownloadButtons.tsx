"use client";

import type { RefObject } from "react";
import type { CardTemplate } from "@/lib/types";

type Props = {
  cardRef: RefObject<HTMLDivElement | null>;
  template: CardTemplate;
  onError: (message: string) => void;
  onDownloaded: () => void;
};

async function download(
  node: HTMLDivElement,
  template: CardTemplate,
  format: "png" | "jpg",
): Promise<void> {
  const width = 1080;
  const height = Math.round((width * template.height) / template.width);
  const options = {
    cacheBust: true,
    width,
    height,
    pixelRatio: 1,
    style: { maxWidth: "none", width: `${width}px`, height: `${height}px` },
  };
  let blob: Blob | null = null;
  node.classList.add("card-exporting");
  try {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const { toCanvas } = await import("html-to-image");
    const canvas = await toCanvas(node, options);
    blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        resolve,
        format === "png" ? "image/png" : "image/jpeg",
        format === "jpg" ? 0.94 : undefined,
      );
    });
  } finally {
    node.classList.remove("card-exporting");
  }
  if (!blob) throw new Error(`Could not create ${format.toUpperCase()} image blob`);

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = `quickcard-${Date.now()}.${format}`;
  link.href = objectUrl;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}

export default function DownloadButtons({
  cardRef,
  template,
  onError,
  onDownloaded,
}: Props) {
  const handleDownload = async (format: "png" | "jpg") => {
    onError("");
    const node = cardRef.current;
    if (!node) {
      onError("The card preview is not ready yet. Please try again.");
      return;
    }

    try {
      await download(node, template, format);
      onDownloaded();
    } catch (error) {
      console.error("Card image export failed", error);
      onError("We couldn’t create the image. Please try again or choose another format.");
    }
  };

  return (
    <div className="download-actions">
      <button type="button" className="button button-primary" onClick={() => handleDownload("png")}>
        Download PNG
      </button>
      <button type="button" className="button button-secondary" onClick={() => handleDownload("jpg")}>
        Download JPG
      </button>
    </div>
  );
}
