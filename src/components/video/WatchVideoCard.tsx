"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  decodeVideoSharePayload,
  findVideoTemplate,
  VIDEO_TEMPLATES,
} from "@/lib/video-templates";
import AnimatedVideoCanvas, {
  playCardMelody,
  type AnimatedVideoHandle,
} from "./AnimatedVideoCanvas";

export default function WatchVideoCard({ encoded }: { encoded?: string }) {
  const payload = encoded ? decodeVideoSharePayload(encoded) : null;
  const template =
    (payload ? findVideoTemplate(payload.t) : undefined) ?? VIDEO_TEMPLATES[0];

  const headline = payload?.h || template.defaultHeadline;
  const name = payload?.n || template.defaultName;
  const message = payload?.m || template.defaultMessage;
  const from = payload?.f ?? template.defaultFrom;
  const aspect = payload?.a ?? "portrait";
  const fontStyle = payload?.s ?? "classic";
  const allowMusic = (payload?.mu ?? 1) === 1;

  const [opened, setOpened] = useState(false);
  const [muted, setMuted] = useState(!allowMusic);
  const videoRef = useRef<AnimatedVideoHandle>(null);
  const stopAudioRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      if (stopAudioRef.current) stopAudioRef.current();
    };
  }, []);

  const startPlayback = () => {
    setOpened(true);
    window.setTimeout(() => {
      videoRef.current?.replay();
      if (!muted) {
        if (stopAudioRef.current) stopAudioRef.current();
        stopAudioRef.current = playCardMelody(template.melody);
      }
    }, 60);
  };

  const handleReplay = () => {
    videoRef.current?.replay();
    if (stopAudioRef.current) {
      stopAudioRef.current();
      stopAudioRef.current = null;
    }
    if (!muted) {
      stopAudioRef.current = playCardMelody(template.melody);
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (next && stopAudioRef.current) {
      stopAudioRef.current();
      stopAudioRef.current = null;
    }
  };

  if (!opened) {
    return (
      <section className="watch-envelope-screen">
        <div
          className="watch-envelope-card"
          style={{
            background: `linear-gradient(155deg, ${template.bgTop}, ${template.bgBottom})`,
            color: template.textPrimary,
            borderColor: `${template.accent}66`,
          }}
        >
          <span className="watch-envelope-tag" style={{ color: template.accent }}>
            Animated {template.occasion} Card
          </span>
          <h1>
            {name ? `A special card for ${name}` : "You received an animated card!"}
          </h1>
          <p style={{ color: template.textMuted }}>
            {from ? `Sent ${from}` : "Tap below to open and watch your greeting card."}
          </p>
          <button
            type="button"
            className="button watch-open-btn"
            style={{ background: template.accent, color: "#141e1b" }}
            onClick={startPlayback}
          >
            Open &amp; Play Card ▶
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="watch-player-screen">
      <div className={`watch-player-frame video-aspect-${aspect}`}>
        <AnimatedVideoCanvas
          ref={videoRef}
          template={template}
          headline={headline}
          name={name}
          message={message}
          from={from}
          aspect={aspect}
          fontStyle={fontStyle}
        />
      </div>

      <div className="watch-controls">
        <button type="button" className="button button-secondary" onClick={handleReplay}>
          Replay ↻
        </button>
        <button type="button" className="button button-ghost" onClick={toggleMute}>
          {muted ? "Sound Off" : "Chime On"}
        </button>
      </div>

      <div className="watch-viral-cta">
        <p>Want to send one back?</p>
        <Link className="button button-primary" href="/videos">
          Make Your Own Free Video Card →
        </Link>
      </div>
    </section>
  );
}
