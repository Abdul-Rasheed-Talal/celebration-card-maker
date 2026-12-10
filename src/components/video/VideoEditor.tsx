"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { processUploadedPhoto } from "@/lib/image-processing";
import { startReelPlaybackAudio } from "@/lib/video-audio-engine";
import {
  BUILTIN_TRACKS,
  COLLAGE_LAYOUTS,
  createDefaultSlidesForTemplate,
  getDefaultParticleEffect,
  getSamplePhotosForCategory,
  REEL_CAMERA_FX,
  REEL_FILTERS,
  REEL_PARTICLE_FX,
  REEL_TRANSITIONS,
  type BuiltInTrackId,
  type ReelAudioConfig,
  type ReelCameraFx,
  type ReelEffectOverlay,
  type ReelFilter,
  type ReelTransition,
  type SlideCollageLayout,
  type SlideMotion,
  type VideoAspect,
  type VideoSlide,
} from "@/lib/video-reel-types";
import { encodeVideoSharePayload, type VideoTemplate } from "@/lib/video-templates";
import AnimatedVideoCanvas, { type AnimatedVideoHandle } from "./AnimatedVideoCanvas";

type StudioTab = "photos" | "text" | "fx" | "music" | "export";

function formatSec(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem < 10 ? "0" : ""}${rem.toFixed(1)}`;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem < 10 ? "0" : ""}${rem}`;
}

export default function VideoEditor({ template }: { template: VideoTemplate }) {
  const [activeTab, setActiveTab] = useState<StudioTab>("photos");
  const [slides, setSlides] = useState<VideoSlide[]>(() =>
    createDefaultSlidesForTemplate(template),
  );
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [mediaTray, setMediaTray] = useState<string[]>(() =>
    getSamplePhotosForCategory(template.categorySlug),
  );
  const [pendingSlotIdx, setPendingSlotIdx] = useState<number | null>(null);

  const [from, setFrom] = useState(template.defaultFrom);
  const [aspect, setAspect] = useState<VideoAspect>("portrait");
  const [fontStyle, setFontStyle] = useState<"classic" | "script" | "modern">("classic");
  const [transition, setTransition] = useState<ReelTransition>("zoom-blur");
  const [filter, setFilter] = useState<ReelFilter>("warm-film");
  const [cameraFx, setCameraFx] = useState<ReelCameraFx>("light-leak");
  const [particleEffect, setParticleEffect] = useState<ReelEffectOverlay>(() =>
    getDefaultParticleEffect(template),
  );

  const [audioConfig, setAudioConfig] = useState<ReelAudioConfig>({
    mode: "builtin",
    builtinTrack: template.melody,
    startOffsetSec: 0,
    volume: 0.8,
  });

  const [paused, setPaused] = useState(false);
  const [playTimeSec, setPlayTimeSec] = useState(0);
  const [playingSlideIdx, setPlayingSlideIdx] = useState(0);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const [photoBusy, setPhotoBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const videoRef = useRef<AnimatedVideoHandle>(null);
  const multiPhotoRef = useRef<HTMLInputElement>(null);
  const slotPhotoRef = useRef<HTMLInputElement>(null);
  const audioFileRef = useRef<HTMLInputElement>(null);
  const stopAudioRef = useRef<(() => void) | null>(null);
  const customAudioUrlRef = useRef<string | null>(null);

  const totalDurationSec = useMemo(
    () => slides.reduce((sum, s) => sum + Math.max(1.2, s.durationSec), 0),
    [slides],
  );

  const safeSelectedIdx = Math.min(selectedSlideIdx, Math.max(0, slides.length - 1));
  const activeSlide = slides[safeSelectedIdx] ?? slides[0];

  const slideStartOffsets = useMemo(() => {
    const out: number[] = [];
    let acc = 0;
    for (const s of slides) {
      out.push(acc);
      acc += Math.max(1.2, s.durationSec);
    }
    return out;
  }, [slides]);

  const stopLiveAudio = useCallback(() => {
    if (stopAudioRef.current) {
      stopAudioRef.current();
      stopAudioRef.current = null;
    }
    setAudioPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      if (stopAudioRef.current) stopAudioRef.current();
      if (customAudioUrlRef.current) URL.revokeObjectURL(customAudioUrlRef.current);
    };
  }, []);

  const handleTimeUpdate = useCallback((timeSec: number, slideIdx: number) => {
    setPlayTimeSec(timeSec);
    setPlayingSlideIdx(slideIdx);
  }, []);

  const startWithMusic = useCallback(
    (fromSec = 0) => {
      stopLiveAudio();
      setPaused(false);
      if (fromSec === 0) {
        videoRef.current?.replay();
      } else {
        videoRef.current?.seekTo(fromSec);
      }
      if (audioConfig.mode !== "silent" && audioConfig.builtinTrack !== "silent") {
        stopAudioRef.current = startReelPlaybackAudio(audioConfig, totalDurationSec, fromSec);
        setAudioPlaying(true);
      }
    },
    [audioConfig, stopLiveAudio, totalDurationSec],
  );

  const handleTogglePlay = () => {
    if (paused) {
      startWithMusic(playTimeSec);
    } else {
      setPaused(true);
      stopLiveAudio();
    }
  };

  const handleSelectSlide = (idx: number) => {
    setSelectedSlideIdx(idx);
    const offset = slideStartOffsets[idx] ?? 0;
    videoRef.current?.seekTo(offset + 0.35);
    setPlayTimeSec(offset + 0.35);
    setPlayingSlideIdx(idx);
  };

  const updateActiveSlide = (patch: Partial<VideoSlide>) => {
    setSlides((prev) =>
      prev.map((slide, idx) => (idx === safeSelectedIdx ? { ...slide, ...patch } : slide)),
    );
  };

  const handleLayoutChange = (layout: SlideCollageLayout) => {
    const def = COLLAGE_LAYOUTS.find((l) => l.id === layout);
    const needed = def?.slots ?? 1;
    const currentPhotos = [...activeSlide.photos];
    // Auto-fill extra collage slots cleanly from the media tray so users immediately see the collage!
    while (currentPhotos.length < needed && mediaTray.length > 0) {
      currentPhotos.push(mediaTray[currentPhotos.length % mediaTray.length]);
    }
    updateActiveSlide({ layout, photos: currentPhotos });
  };

  const handleUploadMultiplePhotos = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError("");
    setPhotoBusy(true);
    try {
      const processed: string[] = [];
      const files = Array.from(fileList).slice(0, 10);
      for (const file of files) {
        const res = await processUploadedPhoto(file);
        if (res.ok) processed.push(res.dataUrl);
      }
      if (processed.length === 0) {
        setError("Could not read those image files. Try JPG, PNG, or WebP photos.");
        return;
      }

      setMediaTray((prev) => [...processed, ...prev].slice(0, 20));

      if (processed.length === 1) {
        // Put single photo straight into active slide slot 0 (and switch out of text-only if needed)
        const nextPhotos = [...activeSlide.photos];
        nextPhotos[0] = processed[0];
        updateActiveSlide({
          photos: nextPhotos,
          layout: activeSlide.layout === "text-only" ? "framed" : activeSlide.layout,
        });
        setStatus("Added photo to current slide!");
      } else {
        // Multi-photo TikTok edit! Create fresh slides for all uploaded photos!
        const motions: SlideMotion[] = ["zoom-in", "pan-right", "zoom-out", "pan-left", "drift"];
        const newSlides: VideoSlide[] = processed.map((url, idx) => ({
          id: `slide-${Date.now()}-${idx}`,
          photos: [url],
          layout: idx % 3 === 1 ? "full" : "framed",
          headline: idx === 0 ? template.defaultHeadline : "",
          subtext: idx === 0 ? template.defaultName : idx === processed.length - 1 ? template.defaultMessage : "",
          durationSec: 2.8,
          motion: motions[idx % motions.length],
        }));
        setSlides(newSlides);
        setSelectedSlideIdx(0);
        videoRef.current?.replay();
        setStatus(`Created a ${newSlides.length}-slide photo reel with your pictures!`);
      }
    } finally {
      setPhotoBusy(false);
      if (multiPhotoRef.current) multiPhotoRef.current.value = "";
    }
  };

  const handleUploadSlotPhoto = async (file?: File) => {
    if (!file || pendingSlotIdx === null) return;
    setError("");
    setPhotoBusy(true);
    try {
      const res = await processUploadedPhoto(file);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setMediaTray((prev) => [res.dataUrl, ...prev].slice(0, 20));
      const nextPhotos = [...activeSlide.photos];
      nextPhotos[pendingSlotIdx] = res.dataUrl;
      updateActiveSlide({ photos: nextPhotos });
      setStatus(`Updated photo slot ${pendingSlotIdx + 1}!`);
    } finally {
      setPhotoBusy(false);
      setPendingSlotIdx(null);
      if (slotPhotoRef.current) slotPhotoRef.current.value = "";
    }
  };

  const assignTrayPhotoToSlide = (url: string) => {
    const slotCount = COLLAGE_LAYOUTS.find((l) => l.id === activeSlide.layout)?.slots ?? 1;
    if (slotCount === 0) {
      updateActiveSlide({ layout: "framed", photos: [url] });
      return;
    }
    const next = [...activeSlide.photos];
    // Fill first empty slot or rotate slot 0
    const emptyIdx = next.findIndex((p, i) => i < slotCount && !p);
    if (emptyIdx >= 0) {
      next[emptyIdx] = url;
    } else if (next.length < slotCount) {
      next.push(url);
    } else {
      next[0] = url;
    }
    updateActiveSlide({ photos: next });
  };

  const handleAddSlide = () => {
    if (slides.length >= 12) {
      setError("You can add up to 12 slides per video reel.");
      return;
    }
    const sample = mediaTray[slides.length % Math.max(1, mediaTray.length)];
    const nextSlide: VideoSlide = {
      id: `slide-${Date.now()}`,
      photos: sample ? [sample] : [],
      layout: "full",
      headline: "",
      subtext: "",
      durationSec: 3.0,
      motion: "zoom-in",
    };
    const nextIdx = slides.length;
    setSlides((prev) => [...prev, nextSlide]);
    setSelectedSlideIdx(nextIdx);
  };

  const handleDuplicateSlide = () => {
    if (slides.length >= 12) return;
    const copy: VideoSlide = {
      ...activeSlide,
      id: `slide-${Date.now()}`,
      photos: [...activeSlide.photos],
    };
    setSlides((prev) => [
      ...prev.slice(0, safeSelectedIdx + 1),
      copy,
      ...prev.slice(safeSelectedIdx + 1),
    ]);
    setSelectedSlideIdx(safeSelectedIdx + 1);
  };

  const handleMoveSlide = (dir: -1 | 1) => {
    const target = safeSelectedIdx + dir;
    if (target < 0 || target >= slides.length) return;
    setSlides((prev) => {
      const next = [...prev];
      const [item] = next.splice(safeSelectedIdx, 1);
      next.splice(target, 0, item);
      return next;
    });
    setSelectedSlideIdx(target);
  };

  const handleDeleteSlide = () => {
    if (slides.length <= 1) return;
    setSlides((prev) => prev.filter((_, idx) => idx !== safeSelectedIdx));
    setSelectedSlideIdx(Math.max(0, safeSelectedIdx - 1));
  };

  const handleUploadAudioSong = (file?: File) => {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("audio/") && !/\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(file.name)) {
      setError("Please select an audio file (MP3, M4A, WAV, or OGG).");
      return;
    }
    if (customAudioUrlRef.current) {
      URL.revokeObjectURL(customAudioUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    customAudioUrlRef.current = url;

    const probe = new Audio(url);
    probe.addEventListener(
      "loadedmetadata",
      () => {
        const dur = Number.isFinite(probe.duration) ? probe.duration : 120;
        setAudioConfig((prev) => ({
          ...prev,
          mode: "custom",
          customAudioUrl: url,
          customAudioName: file.name,
          customAudioDuration: dur,
          startOffsetSec: 0,
        }));
        setStatus(`Loaded song "${file.name}" — drag Start Time below to pick your favourite part!`);
      },
      { once: true },
    );
    probe.addEventListener(
      "error",
      () => {
        setError("Could not decode that audio file. Try a standard MP3, M4A, or WAV file.");
      },
      { once: true },
    );
    if (audioFileRef.current) audioFileRef.current.value = "";
  };

  const sharePath = useMemo(() => {
    const first = slides[0];
    const encoded = encodeVideoSharePayload({
      t: template.id,
      h: first?.headline || template.defaultHeadline,
      n: first?.subtext || template.defaultName,
      m: slides[1]?.subtext || template.defaultMessage,
      f: from,
      a: aspect,
      s: fontStyle,
      mu: audioConfig.mode === "silent" ? 0 : 1,
    });
    return `/watch?d=${encoded}`;
  }, [template, slides, from, aspect, fontStyle, audioConfig.mode]);

  const getAbsoluteShareUrl = () => {
    if (typeof window === "undefined") return sharePath;
    return `${window.location.origin}${sharePath}`;
  };

  const handleCopyShareLink = async () => {
    setError("");
    const url = getAbsoluteShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setStatus("Shareable animated card link copied! Paste it on WhatsApp, SMS, or Instagram.");
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setStatus(`Share link ready: ${url}`);
    }
  };

  const handleWhatsAppShare = () => {
    const url = getAbsoluteShareUrl();
    const text = `I made an animated ${template.occasion.toLowerCase()} video card for you! Open it here: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const handleDownloadVideo = async () => {
    setError("");
    stopLiveAudio();
    setPaused(false);
    setStatus(
      `Exporting ${totalDurationSec.toFixed(1)}s HD Reel (${slides.length} slides${audioConfig.mode !== "silent" ? " + music" : ""})... keep this tab open.`,
    );
    setRecording(true);
    try {
      const blob = await videoRef.current?.recordVideo(audioConfig);
      if (!blob) throw new Error("Could not record video.");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.download = `quickcard-reel-${template.id}-${aspect}.webm`;
      a.href = url;
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setStatus(
        `Exported ${totalDurationSec.toFixed(1)}s HD Video Reel with transitions, effects & music!`,
      );
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Video export isn't supported on this browser — try Chrome/Edge or use Share Link.",
      );
      setStatus("");
    } finally {
      setRecording(false);
    }
  };

  const currentSlotCount =
    COLLAGE_LAYOUTS.find((l) => l.id === activeSlide.layout)?.slots ?? 1;

  return (
    <div className="editor-shell reel-studio-shell">
      <input
        ref={multiPhotoRef}
        type="file"
        accept="image/*"
        multiple
        className="visually-hidden"
        aria-label="Upload one or more photos to your video reel"
        onChange={(e) => handleUploadMultiplePhotos(e.target.files)}
      />
      <input
        ref={slotPhotoRef}
        type="file"
        accept="image/*"
        className="visually-hidden"
        aria-label="Upload photo for collage slot"
        onChange={(e) => handleUploadSlotPhoto(e.target.files?.[0])}
      />
      <input
        ref={audioFileRef}
        type="file"
        accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
        className="visually-hidden"
        aria-label="Upload your own song for video card"
        onChange={(e) => handleUploadAudioSong(e.target.files?.[0])}
      />

      {/* Top Studio Header */}
      <div className="editor-topbar">
        <Link className="editor-back-link" href="/videos">
          ← Video Cards
        </Link>
        <h1 className="editor-topbar-title">{template.title}</h1>
        <div className="editor-topbar-actions">
          <button
            type="button"
            className="editor-top-reset"
            onClick={() => startWithMusic(0)}
          >
            {audioPlaying ? "Restart ↻" : "Play ♪"}
          </button>
          <button
            type="button"
            className="editor-top-save"
            onClick={() => setActiveTab("export")}
          >
            Export ↓
          </button>
        </div>
      </div>

      <div className="editor-studio">
        {/* Left / Upper Preview Stage + CapCut Timeline */}
        <div className="editor-preview-col">
          <div className="editor-stage reel-stage">
            <div className={`video-stage-frame video-aspect-${aspect}`}>
              <AnimatedVideoCanvas
                ref={videoRef}
                template={template}
                slides={slides}
                transition={transition}
                filter={filter}
                cameraFx={cameraFx}
                particleEffect={particleEffect}
                from={from}
                aspect={aspect}
                fontStyle={fontStyle}
                paused={paused}
                onTimeUpdate={handleTimeUpdate}
              />
            </div>

            {/* Playback & Scrub Bar */}
            <div className="reel-transport">
              <button
                type="button"
                className="reel-play-btn"
                onClick={handleTogglePlay}
                aria-label={paused ? "Play reel" : "Pause reel"}
              >
                {paused ? "▶" : "❚❚"}
              </button>
              <input
                type="range"
                className="reel-scrubber"
                min={0}
                max={totalDurationSec}
                step={0.05}
                value={Math.min(playTimeSec, totalDurationSec)}
                aria-label="Scrub video timeline"
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setPlayTimeSec(val);
                  videoRef.current?.seekTo(val);
                }}
              />
              <span className="reel-timecode">
                {formatSec(playTimeSec)} / {formatSec(totalDurationSec)}
              </span>
            </div>

            {/* CapCut-Style Horizontal Slide Timeline */}
            <div className="reel-timeline-strip" aria-label="Video slides timeline">
              {slides.map((slide, idx) => {
                const thumb = slide.photos[0];
                const isSelected = idx === safeSelectedIdx;
                const isPlayingNow = idx === playingSlideIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    className={`reel-slide-chip ${isSelected ? "slide-selected" : ""} ${isPlayingNow ? "slide-playing" : ""}`}
                    onClick={() => handleSelectSlide(idx)}
                  >
                    <span
                      className="reel-slide-thumb"
                      style={{
                        backgroundImage: thumb ? `url(${thumb})` : undefined,
                        backgroundColor: template.bgTop,
                      }}
                    >
                      {!thumb ? "✦" : null}
                      <span className="reel-slide-dur">{slide.durationSec.toFixed(1)}s</span>
                    </span>
                    <span className="reel-slide-meta">
                      Slide {idx + 1} · {slide.layout === "framed" ? "Photo" : slide.layout}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                className="reel-add-chip"
                disabled={photoBusy}
                onClick={() => multiPhotoRef.current?.click()}
              >
                <span>+</span>
                <small>Add Photos</small>
              </button>
            </div>
          </div>

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          {status ? (
            <p className="form-success" role="status">
              {status}
            </p>
          ) : null}

          {/* Desktop Export Box */}
          <div className="desktop-download-area">
            <div className="video-share-box">
              <div className="video-share-primary-row">
                <button
                  type="button"
                  className="button button-primary"
                  disabled={recording}
                  onClick={handleDownloadVideo}
                >
                  {recording
                    ? `Recording ${totalDurationSec.toFixed(0)}s HD Reel...`
                    : `Export HD Video Reel (${totalDurationSec.toFixed(0)}s)`}
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={handleCopyShareLink}
                >
                  {copied ? "Link Copied ✓" : "Copy Share Link"}
                </button>
              </div>
              <div className="video-share-secondary-row">
                <button
                  type="button"
                  className="button button-ghost"
                  onClick={() => startWithMusic(0)}
                >
                  ▶ Play Reel with Music
                </button>
                <button
                  type="button"
                  className="button button-ghost"
                  onClick={handleWhatsAppShare}
                >
                  Share on WhatsApp
                </button>
              </div>
              <p className="privacy-note">
                100% private in-browser rendering — your photos and custom songs never leave your
                device and export directly into the HD video file.
              </p>
            </div>
          </div>
        </div>

        {/* Right / Bottom Sheet Inspector */}
        <div className="editor-inspector">
          <div className="editor-tabs" role="tablist" aria-label="Reel studio tools">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "photos"}
              className={activeTab === "photos" ? "tab-active" : ""}
              onClick={() => setActiveTab("photos")}
            >
              <span>Photos</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "fx"}
              className={activeTab === "fx" ? "tab-active" : ""}
              onClick={() => setActiveTab("fx")}
            >
              <span>FX &amp; Blur</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "music"}
              className={activeTab === "music" ? "tab-active" : ""}
              onClick={() => setActiveTab("music")}
            >
              <span>Music</span>
            </button>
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
              aria-selected={activeTab === "export"}
              className={`tab-save-mobile ${activeTab === "export" ? "tab-active" : ""}`}
              onClick={() => setActiveTab("export")}
            >
              <span>Export</span>
            </button>
          </div>

          <div className="editor-panel-scroll">
            <form className="editor-panel" onSubmit={(e) => e.preventDefault()}>
              {/* TAB 1: PHOTOS, COLLAGES & SLIDES */}
              {activeTab === "photos" ? (
                <div className="panel-stack" role="tabpanel">
                  <div className="photo-upload-card">
                    <button
                      type="button"
                      className="button button-primary photo-pick-btn"
                      disabled={photoBusy}
                      onClick={() => multiPhotoRef.current?.click()}
                    >
                      {photoBusy ? "Loading photos..." : "+ Upload Photos (1 or Multiple)"}
                    </button>
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={handleAddSlide}
                    >
                      + Blank Slide
                    </button>
                  </div>

                  {/* Selected Slide Actions */}
                  <div className="reel-slide-toolbar">
                    <strong>Editing Slide {safeSelectedIdx + 1} of {slides.length}</strong>
                    <div className="reel-slide-btns">
                      <button
                        type="button"
                        disabled={safeSelectedIdx === 0}
                        onClick={() => handleMoveSlide(-1)}
                        title="Move slide left"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        disabled={safeSelectedIdx === slides.length - 1}
                        onClick={() => handleMoveSlide(1)}
                        title="Move slide right"
                      >
                        →
                      </button>
                      <button type="button" onClick={handleDuplicateSlide} title="Duplicate slide">
                        Copy
                      </button>
                      <button
                        type="button"
                        disabled={slides.length <= 1}
                        onClick={handleDeleteSlide}
                        title="Delete slide"
                      >
                        Del
                      </button>
                    </div>
                  </div>

                  {/* Collage Layout Picker */}
                  <div className="control-group">
                    <span className="control-label">Slide Collage Layout</span>
                    <div className="reel-chip-grid">
                      {COLLAGE_LAYOUTS.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          className={activeSlide.layout === l.id ? "chip-active" : ""}
                          onClick={() => handleLayoutChange(l.id)}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Individual Collage Photo Slots */}
                  {currentSlotCount > 0 ? (
                    <div className="control-group">
                      <span className="control-label">
                        Tap a photo slot to replace ({currentSlotCount}{" "}
                        {currentSlotCount === 1 ? "photo" : "photos"} in this slide)
                      </span>
                      <div className="reel-slot-row">
                        {Array.from({ length: currentSlotCount }, (_, sIdx) => {
                          const src = activeSlide.photos[sIdx];
                          return (
                            <button
                              key={sIdx}
                              type="button"
                              className="reel-photo-slot"
                              style={{ backgroundImage: src ? `url(${src})` : undefined }}
                              onClick={() => {
                                setPendingSlotIdx(sIdx);
                                slotPhotoRef.current?.click();
                              }}
                            >
                              <span>{src ? `Replace #${sIdx + 1}` : `+ Photo #${sIdx + 1}`}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {/* Quick Media Tray */}
                  {mediaTray.length > 0 ? (
                    <div className="control-group">
                      <span className="control-label">Quick-pick from your uploaded &amp; sample photos</span>
                      <div className="reel-media-tray">
                        {mediaTray.map((url, idx) => (
                          <button
                            key={`${url.slice(0, 32)}-${idx}`}
                            type="button"
                            className="reel-tray-thumb"
                            style={{ backgroundImage: `url(${url})` }}
                            aria-label={`Use photo ${idx + 1}`}
                            onClick={() => assignTrayPhotoToSlide(url)}
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* Slide Motion + Duration */}
                  <div className="control-group">
                    <span className="control-label">Slide Camera Motion</span>
                    <div className="reel-chip-grid">
                      {(
                        [
                          { id: "zoom-in", label: "Zoom In" },
                          { id: "zoom-out", label: "Zoom Out" },
                          { id: "pan-right", label: "Pan Right" },
                          { id: "pan-left", label: "Pan Left" },
                          { id: "drift", label: "Smooth Drift" },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          className={activeSlide.motion === m.id ? "chip-active" : ""}
                          onClick={() => updateActiveSlide({ motion: m.id })}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="slider-row">
                    <span>Slide Duration</span>
                    <input
                      type="range"
                      min={1.5}
                      max={6.0}
                      step={0.2}
                      value={activeSlide.durationSec}
                      onChange={(e) =>
                        updateActiveSlide({ durationSec: Number(e.target.value) })
                      }
                    />
                    <output>{activeSlide.durationSec.toFixed(1)}s</output>
                  </label>
                </div>
              ) : null}

              {/* TAB 2: TRANSITIONS, MOTION BLUR, FILTERS & PARTICLE FX */}
              {activeTab === "fx" ? (
                <div className="panel-stack" role="tabpanel">
                  <div className="control-group">
                    <span className="control-label">Slide Transition &amp; Motion Blur</span>
                    <div className="reel-chip-grid">
                      {REEL_TRANSITIONS.map((tr) => (
                        <button
                          key={tr.id}
                          type="button"
                          className={transition === tr.id ? "chip-active" : ""}
                          onClick={() => {
                            setTransition(tr.id);
                            startWithMusic(0);
                          }}
                        >
                          {tr.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group">
                    <span className="control-label">Cinematic Color Filter</span>
                    <div className="reel-chip-grid">
                      {REEL_FILTERS.map((fl) => (
                        <button
                          key={fl.id}
                          type="button"
                          className={filter === fl.id ? "chip-active" : ""}
                          onClick={() => setFilter(fl.id)}
                        >
                          {fl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group">
                    <span className="control-label">Camera Effect</span>
                    <div className="reel-chip-grid">
                      {REEL_CAMERA_FX.map((fx) => (
                        <button
                          key={fx.id}
                          type="button"
                          className={cameraFx === fx.id ? "chip-active" : ""}
                          onClick={() => setCameraFx(fx.id)}
                        >
                          {fx.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group">
                    <span className="control-label">Occasion Animation Overlay</span>
                    <div className="reel-chip-grid">
                      {REEL_PARTICLE_FX.map((pf) => (
                        <button
                          key={pf.id}
                          type="button"
                          className={particleEffect === pf.id ? "chip-active" : ""}
                          onClick={() => setParticleEffect(pf.id)}
                        >
                          {pf.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="control-group">
                    <span className="control-label">Video Format</span>
                    <div className="segmented-control segmented-3">
                      {(
                        [
                          { id: "portrait", label: "Reels 9:16" },
                          { id: "square", label: "Square 1:1" },
                          { id: "landscape", label: "Wide 16:9" },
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
                </div>
              ) : null}

              {/* TAB 3: CUSTOM SONG UPLOAD & BUILT-IN MUSIC */}
              {activeTab === "music" ? (
                <div className="panel-stack" role="tabpanel">
                  <div className="photo-upload-card">
                    <button
                      type="button"
                      className="button button-primary photo-pick-btn"
                      onClick={() => audioFileRef.current?.click()}
                    >
                      {audioConfig.customAudioName
                        ? "Change Custom Song (MP3/WAV)"
                        : "♫ Upload Your Own Song"}
                    </button>
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => (audioPlaying ? stopLiveAudio() : startWithMusic(0))}
                    >
                      {audioPlaying ? "Stop ⏹" : "Preview ▶"}
                    </button>
                  </div>

                  {audioConfig.customAudioName ? (
                    <div className="reel-song-box">
                      <div className="reel-song-header">
                        <strong>♫ {audioConfig.customAudioName}</strong>
                        <button
                          type="button"
                          className="reel-song-remove"
                          onClick={() => {
                            stopLiveAudio();
                            setAudioConfig((prev) => ({
                              ...prev,
                              mode: "builtin",
                              customAudioName: undefined,
                              customAudioUrl: undefined,
                              startOffsetSec: 0,
                            }));
                          }}
                        >
                          Remove
                        </button>
                      </div>
                      <label className="slider-row">
                        <span>Song Start (Chorus)</span>
                        <input
                          type="range"
                          min={0}
                          max={Math.max(1, Math.floor((audioConfig.customAudioDuration ?? 60) - 3))}
                          step={1}
                          value={audioConfig.startOffsetSec}
                          onChange={(e) =>
                            setAudioConfig((prev) => ({
                              ...prev,
                              mode: "custom",
                              startOffsetSec: Number(e.target.value),
                            }))
                          }
                        />
                        <output>{formatClock(audioConfig.startOffsetSec)}</output>
                      </label>
                    </div>
                  ) : null}

                  <div className="control-group">
                    <span className="control-label">Or pick a built-in music track</span>
                    <div className="reel-chip-grid">
                      {BUILTIN_TRACKS.map((tr) => {
                        const isSelected =
                          audioConfig.mode !== "custom" &&
                          ((tr.id === "silent" && audioConfig.mode === "silent") ||
                            (audioConfig.mode === "builtin" && audioConfig.builtinTrack === tr.id));
                        return (
                          <button
                            key={tr.id}
                            type="button"
                            className={isSelected ? "chip-active" : ""}
                            onClick={() => {
                              stopLiveAudio();
                              const nextCfg: ReelAudioConfig = {
                                ...audioConfig,
                                mode: tr.id === "silent" ? "silent" : "builtin",
                                builtinTrack: tr.id as BuiltInTrackId,
                              };
                              setAudioConfig(nextCfg);
                              if (tr.id !== "silent") {
                                stopAudioRef.current = startReelPlaybackAudio(
                                  nextCfg,
                                  totalDurationSec,
                                  0,
                                );
                                setAudioPlaying(true);
                              }
                            }}
                          >
                            {tr.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="slider-row">
                    <span>Music Volume</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={audioConfig.volume}
                      onChange={(e) =>
                        setAudioConfig((prev) => ({
                          ...prev,
                          volume: Number(e.target.value),
                        }))
                      }
                    />
                    <output>{Math.round(audioConfig.volume * 100)}%</output>
                  </label>
                </div>
              ) : null}

              {/* TAB 4: PER-SLIDE TEXT & FONT */}
              {activeTab === "text" ? (
                <div className="panel-stack" role="tabpanel">
                  <div className="text-pair-grid">
                    <label className="field-label">
                      <span>Slide {safeSelectedIdx + 1} Headline</span>
                      <input
                        type="text"
                        maxLength={48}
                        value={activeSlide.headline}
                        placeholder="e.g. Happy Birthday!"
                        onChange={(e) => updateActiveSlide({ headline: e.target.value })}
                      />
                    </label>
                    <label className="field-label">
                      <span>Closing From / Signature (Last Slide)</span>
                      <input
                        type="text"
                        maxLength={40}
                        value={from}
                        onChange={(e) => setFrom(e.target.value)}
                      />
                    </label>
                  </div>
                  <label className="field-label">
                    <span>Slide {safeSelectedIdx + 1} Caption / Name</span>
                    <textarea
                      rows={3}
                      maxLength={160}
                      value={activeSlide.subtext}
                      placeholder="Write a name or short memory..."
                      onChange={(e) => updateActiveSlide({ subtext: e.target.value })}
                    />
                  </label>

                  <div className="control-group">
                    <span className="control-label">Typography Style</span>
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
                </div>
              ) : null}

              {/* TAB 5: MOBILE EXPORT & SHARE */}
              {activeTab === "export" ? (
                <div className="panel-stack" role="tabpanel">
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={recording}
                    onClick={handleDownloadVideo}
                  >
                    {recording
                      ? `Recording ${totalDurationSec.toFixed(0)}s HD Reel...`
                      : `Export HD Video Reel (${totalDurationSec.toFixed(0)}s + Music)`}
                  </button>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={handleCopyShareLink}
                  >
                    {copied ? "Link Copied ✓" : "Copy Playable Card Link"}
                  </button>
                  <button
                    type="button"
                    className="button button-ghost"
                    onClick={handleWhatsAppShare}
                  >
                    Send Card Link on WhatsApp
                  </button>
                  <Link className="button button-ghost" href={sharePath} target="_blank">
                    Preview Shared Link ↗
                  </Link>
                  <p className="panel-helper">
                    Your uploaded photos &amp; custom songs stay 100% private on your device and
                    are saved directly inside the exported HD video reel!
                  </p>
                </div>
              ) : null}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
