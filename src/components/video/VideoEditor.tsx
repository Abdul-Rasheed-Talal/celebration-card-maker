"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { processUploadedPhoto } from "@/lib/image-processing";
import {
  encodeVideoSharePayload,
  type VideoTemplate,
} from "@/lib/video-templates";
import AnimatedVideoCanvas, {
  playCardMelody,
  type AnimatedVideoHandle,
  type VideoAspect,
} from "./AnimatedVideoCanvas";

type Tab = "text" | "photo" | "style" | "share";

export default function VideoEditor({ template }: { template: VideoTemplate }) {
  const [activeTab, setActiveTab] = useState<Tab>("text");
  const [headline, setHeadline] = useState(template.defaultHeadline);
  const [name, setName] = useState(template.defaultName);
  const [message, setMessage] = useState(template.defaultMessage);
  const [from, setFrom] = useState(template.defaultFrom);
  const [aspect, setAspect] = useState<VideoAspect>("portrait");
  const [fontStyle, setFontStyle] = useState<"classic" | "script" | "modern">("classic");
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [photoSrc, setPhotoSrc] = useState<string>();
  const [photoBusy, setPhotoBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const videoRef = useRef<AnimatedVideoHandle>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const stopAudioRef = useRef<(() => void) | null>(null);

  const sharePath = useMemo(() => {
    const encoded = encodeVideoSharePayload({
      t: template.id,
      h: headline,
      n: name,
      m: message,
      f: from,
      a: aspect,
      s: fontStyle,
      mu: musicEnabled ? 1 : 0,
    });
    return `/watch?d=${encoded}`;
  }, [template.id, headline, name, message, from, aspect, fontStyle, musicEnabled]);

  const getAbsoluteShareUrl = () => {
    if (typeof window === "undefined") return sharePath;
    return `${window.location.origin}${sharePath}`;
  };

  const handleReplay = () => {
    videoRef.current?.replay();
    if (stopAudioRef.current) {
      stopAudioRef.current();
      stopAudioRef.current = null;
    }
    if (musicEnabled) {
      stopAudioRef.current = playCardMelody(template.melody);
    }
  };

  const handlePhoto = async (file?: File) => {
    setError("");
    if (!file) return;
    setPhotoBusy(true);
    try {
      const res = await processUploadedPhoto(file);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setPhotoSrc(res.dataUrl);
    } finally {
      setPhotoBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleCopyShareLink = async () => {
    setError("");
    const url = getAbsoluteShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setStatus("Shareable video card link copied! Send it on WhatsApp, SMS, or email.");
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setStatus(`Share link ready: ${url}`);
    }
  };

  const handleWhatsAppShare = () => {
    const url = getAbsoluteShareUrl();
    const label = name.trim() ? `for ${name.trim()}` : "";
    const text = `I made an animated ${template.occasion.toLowerCase()} video card ${label}! Open it here: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const handleNativeShareLink = async () => {
    const url = getAbsoluteShareUrl();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${headline || template.title}${name ? ` — ${name}` : ""}`,
          text: `Open your animated ${template.occasion.toLowerCase()} card:`,
          url,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    await handleCopyShareLink();
  };

  const handleDownloadVideo = async () => {
    setError("");
    setStatus("Recording 6-second HD animated video... please wait a moment.");
    setRecording(true);
    try {
      const blob = await videoRef.current?.recordVideo(6000);
      if (!blob) throw new Error("Could not record video.");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.download = `quickcard-${template.id}-${aspect}.webm`;
      a.href = url;
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setStatus("Downloaded 6-second animated video to your device!");
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Video download isn't supported on this browser — use Share Video Link above (works on every phone!).",
      );
      setStatus("");
    } finally {
      setRecording(false);
    }
  };

  return (
    <div className="editor-shell">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="visually-hidden"
        aria-label="Add optional photo to animated video card"
        onChange={(e) => handlePhoto(e.target.files?.[0])}
      />

      <div className="editor-topbar">
        <Link className="editor-back-link" href="/videos">
          ← Video Cards
        </Link>
        <h1 className="editor-topbar-title">{template.title}</h1>
        <div className="editor-topbar-actions">
          <button type="button" className="editor-top-reset" onClick={handleReplay}>
            Replay ↻
          </button>
          <button
            type="button"
            className="editor-top-save"
            onClick={() => setActiveTab("share")}
          >
            Share Link →
          </button>
        </div>
      </div>

      <div className="editor-studio">
        <div className="editor-preview-col">
          <div className="editor-stage">
            <div className={`video-stage-frame video-aspect-${aspect}`}>
              <AnimatedVideoCanvas
                ref={videoRef}
                template={template}
                headline={headline}
                name={name}
                message={message}
                from={from}
                photoSrc={photoSrc}
                aspect={aspect}
                fontStyle={fontStyle}
              />
            </div>
            <div className="editor-stage-bar">
              <span className="stage-hint">Live 60fps animated greeting card</span>
              <button type="button" className="stage-reset-btn" onClick={handleReplay}>
                Replay with Chime ▶
              </button>
            </div>
          </div>

          {error ? <p className="form-error" role="alert">{error}</p> : null}
          {status ? <p className="form-success" role="status">{status}</p> : null}

          <div className="desktop-download-area">
            <div className="video-share-box">
              <div className="video-share-primary-row">
                <button type="button" className="button button-primary" onClick={handleCopyShareLink}>
                  {copied ? "Link Copied ✓" : "Copy Shareable Video Link"}
                </button>
                <button type="button" className="button button-secondary" onClick={handleWhatsAppShare}>
                  Send on WhatsApp
                </button>
              </div>
              <div className="video-share-secondary-row">
                <Link className="button button-ghost" href={sharePath} target="_blank">
                  Open Recipient Preview ↗
                </Link>
                <button
                  type="button"
                  className="button button-ghost"
                  disabled={recording}
                  onClick={handleDownloadVideo}
                >
                  {recording ? "Recording 6s Video..." : "Download Video (.webm)"}
                </button>
              </div>
              <p className="privacy-note">
                Shareable links open immediately on any phone or computer with no sign-up required.
                {photoSrc ? " Note: uploaded photos stay private in your browser and appear in downloaded videos." : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="editor-inspector">
          <div className="editor-tabs" role="tablist" aria-label="Video card tools">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "text"}
              className={activeTab === "text" ? "tab-active" : ""}
              onClick={() => setActiveTab("text")}
            >
              <span>Text</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "style"}
              className={activeTab === "style" ? "tab-active" : ""}
              onClick={() => setActiveTab("style")}
            >
              <span>Layout &amp; Style</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "photo"}
              className={activeTab === "photo" ? "tab-active" : ""}
              onClick={() => setActiveTab("photo")}
            >
              <span>Photo</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "share"}
              className={`tab-save-mobile ${activeTab === "share" ? "tab-active" : ""}`}
              onClick={() => setActiveTab("share")}
            >
              <span>Share</span>
            </button>
          </div>

          <div className="editor-panel-scroll">
            <form className="editor-panel" onSubmit={(e) => e.preventDefault()}>
              {activeTab === "text" ? (
                <div className="panel-stack" role="tabpanel">
                  <div className="text-pair-grid">
                    <label className="field-label">
                      <span>Headline</span>
                      <input
                        type="text"
                        maxLength={45}
                        value={headline}
                        onChange={(e) => setHeadline(e.target.value)}
                      />
                    </label>
                    <label className="field-label">
                      <span>Recipient Name</span>
                      <input
                        type="text"
                        maxLength={45}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </label>
                  </div>
                  <label className="field-label">
                    <span>Message</span>
                    <textarea
                      rows={3}
                      maxLength={180}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </label>
                  <label className="field-label">
                    <span>From / Signature</span>
                    <input
                      type="text"
                      maxLength={40}
                      value={from}
                      onChange={(e) => setFrom(e.target.value)}
                    />
                  </label>
                </div>
              ) : null}

              {activeTab === "style" ? (
                <div className="panel-stack" role="tabpanel">
                  <div className="control-group">
                    <span className="control-label">Video aspect layout</span>
                    <div className="segmented-control segmented-3">
                      {(
                        [
                          { id: "portrait", label: "Mobile 9:16" },
                          { id: "square", label: "Square 1:1" },
                          { id: "landscape", label: "Desktop 16:9" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={aspect === opt.id ? "seg-active" : ""}
                          onClick={() => setAspect(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group">
                    <span className="control-label">Font style</span>
                    <div className="segmented-control segmented-3">
                      {(
                        [
                          { id: "classic", label: "Classic Serif" },
                          { id: "script", label: "Script" },
                          { id: "modern", label: "Modern Sans" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={fontStyle === opt.id ? "seg-active" : ""}
                          onClick={() => setFontStyle(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group">
                    <span className="control-label">Celebration music chime</span>
                    <div className="segmented-control">
                      <button
                        type="button"
                        className={musicEnabled ? "seg-active" : ""}
                        onClick={() => setMusicEnabled(true)}
                      >
                        Chime On
                      </button>
                      <button
                        type="button"
                        className={!musicEnabled ? "seg-active" : ""}
                        onClick={() => setMusicEnabled(false)}
                      >
                        Silent
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}

              {activeTab === "photo" ? (
                <div className="panel-stack" role="tabpanel">
                  <div className="photo-upload-card">
                    <button
                      type="button"
                      className="button button-primary photo-pick-btn"
                      disabled={photoBusy}
                      onClick={() => fileRef.current?.click()}
                    >
                      {photoBusy
                        ? "Preparing photo..."
                        : photoSrc
                          ? "Change Photo"
                          : "Add Photo for Video Download"}
                    </button>
                    {photoSrc ? (
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => setPhotoSrc(undefined)}
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                  <p className="panel-helper">
                    Photos are animated with a smooth slow-zoom effect inside the video and stay
                    100% private in your browser. Use <strong>Download Video</strong> to save your
                    video with your photo, or <strong>Share Link</strong> for instant link playback!
                  </p>
                </div>
              ) : null}

              {activeTab === "share" ? (
                <div className="panel-stack" role="tabpanel">
                  <button type="button" className="button button-primary" onClick={handleNativeShareLink}>
                    {copied ? "Link Copied ✓" : "Share / Copy Video Link"}
                  </button>
                  <button type="button" className="button button-secondary" onClick={handleWhatsAppShare}>
                    Send Link on WhatsApp
                  </button>
                  <Link className="button button-ghost" href={sharePath} target="_blank">
                    Preview What Recipient Sees ↗
                  </Link>
                  <button
                    type="button"
                    className="button button-ghost"
                    disabled={recording}
                    onClick={handleDownloadVideo}
                  >
                    {recording ? "Recording 6s Video..." : "Download 6s Video (.webm)"}
                  </button>
                </div>
              ) : null}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
