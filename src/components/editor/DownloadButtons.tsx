"use client";

import { useEffect, useState } from "react";
import {
  EXPORT_PRESETS,
  preloadCardArtwork,
  renderCardToBlob,
  type CardExportState,
  type ExportPresetId,
} from "@/lib/render-card-canvas";

type Props = {
  exportState: CardExportState;
  onError: (message: string) => void;
  onDownloaded: () => void;
};

function defaultPresetForTemplate(width: number, height: number): ExportPresetId {
  if (width > height) return "desktop-hd";
  if (Math.abs(width - height) < 10) return "square-social";
  return "classic-hd";
}

export default function DownloadButtons({
  exportState,
  onError,
  onDownloaded,
}: Props) {
  const { template } = exportState;
  const [presetId, setPresetId] = useState<ExportPresetId>(() =>
    defaultPresetForTemplate(template.width, template.height),
  );
  const [busy, setBusy] = useState<"png" | "jpg" | "share" | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const activePreset =
    EXPORT_PRESETS.find((item) => item.id === presetId) ?? EXPORT_PRESETS[2];
  const safeSlug = template.id.replace(/[^a-z0-9-]/gi, "-");

  // Warm the overlay image in memory immediately so export responds in milliseconds
  useEffect(() => {
    preloadCardArtwork(template);
  }, [template]);

  const handleDownload = async (format: "png" | "jpg") => {
    onError("");
    setStatusMessage("");
    setBusy(format);
    try {
      const blob = await renderCardToBlob(exportState, format, presetId);
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `quickcard-${safeSlug}-${activePreset.width}x${activePreset.height}.${format}`;
      link.href = objectUrl;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
      setStatusMessage(
        `Saved ${activePreset.label} (${activePreset.width}×${activePreset.height} ${format.toUpperCase()}).`,
      );
      onDownloaded();
    } catch (error) {
      console.error("Card image export failed", error);
      onError("We couldn't create the image. Please try again or choose another size.");
    } finally {
      setBusy(null);
    }
  };

  const handleNativeShare = async () => {
    onError("");
    setStatusMessage("");
    setBusy("share");
    try {
      const blob = await renderCardToBlob(exportState, "png", presetId);
      const filename = `quickcard-${safeSlug}-${activePreset.width}x${activePreset.height}.png`;
      const file = new File([blob], filename, { type: "image/png" });
      if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: template.title,
          text: "Made with QuickCard",
          files: [file],
        });
        setStatusMessage("Card shared.");
        onDownloaded();
        return;
      }

      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard?.write &&
        typeof ClipboardItem !== "undefined"
      ) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setStatusMessage(
          `Copied ${activePreset.width}×${activePreset.height} card to clipboard — paste it in WhatsApp or email!`,
        );
        onDownloaded();
        return;
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = filename;
      link.href = objectUrl;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
      setStatusMessage("Saved HD card as PNG — attach it in your messaging app.");
      onDownloaded();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      console.error("Card share failed", error);
      onError("Could not open share sheet. Use Download HD PNG or JPG instead.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="download-block">
      <div className="resolution-picker">
        <div className="resolution-header">
          <label htmlFor="export-resolution-select" className="resolution-label">
            Download size
          </label>
          <span className="resolution-dims">
            {activePreset.width} × {activePreset.height} px · {activePreset.aspectLabel}
          </span>
        </div>

        {/* Fast one-tap device pills (great on mobile!) */}
        <div className="resolution-pills" role="group" aria-label="Quick device sizes">
          {EXPORT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={preset.id === presetId ? "res-pill-active" : ""}
              onClick={() => setPresetId(preset.id)}
              title={`${preset.label} (${preset.width}×${preset.height}) — ${preset.hint}`}
            >
              {preset.shortLabel}
            </button>
          ))}
        </div>

        <select
          id="export-resolution-select"
          className="resolution-select"
          value={presetId}
          aria-label="Choose download resolution"
          onChange={(event) => setPresetId(event.target.value as ExportPresetId)}
        >
          {EXPORT_PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.label} ({preset.width}×{preset.height} · {preset.aspectLabel}) — {preset.hint}
            </option>
          ))}
        </select>
        <p className="resolution-hint">{activePreset.hint}</p>
      </div>

      <div className="download-actions">
        <button
          type="button"
          className="button button-primary"
          disabled={busy !== null}
          onClick={() => handleDownload("png")}
        >
          {busy === "png" ? "Saving PNG..." : "Download PNG"}
        </button>
        <button
          type="button"
          className="button button-secondary"
          disabled={busy !== null}
          onClick={() => handleDownload("jpg")}
        >
          {busy === "jpg" ? "Saving JPG..." : "Download JPG"}
        </button>
        <button
          type="button"
          className="button button-ghost download-share-btn"
          disabled={busy !== null}
          onClick={handleNativeShare}
          title="Share image directly or copy to clipboard"
        >
          {busy === "share" ? "Preparing..." : "Share / Copy Card"}
        </button>
      </div>
      {statusMessage ? (
        <p className="form-success" role="status" aria-live="polite">
          {statusMessage}
        </p>
      ) : null}
    </div>
  );
}
