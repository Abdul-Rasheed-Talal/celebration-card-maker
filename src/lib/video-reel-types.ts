import type { VideoEffect, VideoMelody, VideoTemplate } from "./video-templates";

export type VideoAspect = "portrait" | "square" | "landscape";

export type SlideCollageLayout =
  | "full"
  | "framed"
  | "split-v"
  | "split-h"
  | "collage-3"
  | "grid-4"
  | "text-only";

export type SlideMotion = "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "drift";

export type ReelTransition =
  | "zoom-blur"
  | "whip-blur"
  | "spin-blur"
  | "glow-fade"
  | "slide-up"
  | "wipe";

export type ReelFilter =
  | "none"
  | "warm-film"
  | "golden-hour"
  | "vintage"
  | "moody"
  | "dreamy"
  | "vibrant";

export type ReelCameraFx = "none" | "light-leak" | "beat-pulse" | "bokeh" | "film-grain";

export type BuiltInTrackId = VideoMelody | "lofi" | "upbeat" | "silent";

export type VideoSlide = {
  id: string;
  photos: string[];
  layout: SlideCollageLayout;
  headline: string;
  subtext: string;
  durationSec: number;
  motion: SlideMotion;
};

export type ReelAudioConfig = {
  mode: "builtin" | "custom" | "silent";
  builtinTrack: BuiltInTrackId;
  customAudioUrl?: string;
  customAudioName?: string;
  customAudioDuration?: number;
  startOffsetSec: number;
  volume: number;
};

export type ReelEffectOverlay = VideoEffect | "balloons";

export const COLLAGE_LAYOUTS: {
  id: SlideCollageLayout;
  label: string;
  slots: number;
}[] = [
  { id: "framed", label: "Framed", slots: 1 },
  { id: "full", label: "Full Bleed", slots: 1 },
  { id: "split-v", label: "2-Split Side", slots: 2 },
  { id: "split-h", label: "2-Split Stack", slots: 2 },
  { id: "collage-3", label: "3-Photo Collage", slots: 3 },
  { id: "grid-4", label: "4-Photo Grid", slots: 4 },
  { id: "text-only", label: "Text & Art", slots: 0 },
];

export const REEL_TRANSITIONS: { id: ReelTransition; label: string }[] = [
  { id: "zoom-blur", label: "Zoom Blur" },
  { id: "whip-blur", label: "Whip Blur" },
  { id: "spin-blur", label: "Spin Blur" },
  { id: "glow-fade", label: "Glow Fade" },
  { id: "slide-up", label: "Slide Push" },
  { id: "wipe", label: "Curtain Wipe" },
];

export const REEL_FILTERS: { id: ReelFilter; label: string; css: string }[] = [
  { id: "none", label: "Original", css: "none" },
  { id: "warm-film", label: "Warm Film", css: "contrast(1.06) saturate(1.16) sepia(0.16)" },
  { id: "golden-hour", label: "Golden Hour", css: "brightness(1.05) saturate(1.3) sepia(0.24) hue-rotate(-6deg)" },
  { id: "vintage", label: "Vintage", css: "contrast(0.94) saturate(0.78) sepia(0.36)" },
  { id: "moody", label: "Moody Noir", css: "contrast(1.22) brightness(0.88) saturate(0.72)" },
  { id: "dreamy", label: "Dreamy Glow", css: "brightness(1.09) contrast(0.95) saturate(1.18)" },
  { id: "vibrant", label: "Vibrant Pop", css: "contrast(1.1) saturate(1.42)" },
];

export const REEL_CAMERA_FX: { id: ReelCameraFx; label: string }[] = [
  { id: "light-leak", label: "Light Leaks" },
  { id: "beat-pulse", label: "Beat Pulse" },
  { id: "bokeh", label: "Bokeh Glow" },
  { id: "film-grain", label: "Film Grain" },
  { id: "none", label: "Clean" },
];

export const REEL_PARTICLE_FX: { id: ReelEffectOverlay; label: string }[] = [
  { id: "balloons", label: "Balloons" },
  { id: "confetti", label: "Confetti" },
  { id: "petals", label: "Rose Petals" },
  { id: "hearts", label: "Hearts" },
  { id: "lanterns", label: "Lanterns" },
  { id: "fireworks", label: "Fireworks" },
  { id: "sparkles", label: "Starlight" },
  { id: "snow", label: "Snowfall" },
];

export const BUILTIN_TRACKS: { id: BuiltInTrackId; label: string; bpm: number }[] = [
  { id: "birthday", label: "Birthday Chime", bpm: 112 },
  { id: "upbeat", label: "TikTok Pop Beat", bpm: 120 },
  { id: "celebration", label: "Celebration Spark", bpm: 118 },
  { id: "warm", label: "Romantic Piano", bpm: 92 },
  { id: "lofi", label: "Lo-Fi Memories", bpm: 84 },
  { id: "peaceful", label: "Peaceful Harp", bpm: 78 },
  { id: "silent", label: "No Music", bpm: 100 },
];

export function getSamplePhotosForCategory(categorySlug: string): string[] {
  const weddingLike = new Set([
    "wedding-cards",
    "anniversary-cards",
    "engagement-cards",
    "valentines-day-cards",
  ]);
  const festiveLike = new Set([
    "eid-cards",
    "ramadan-cards",
    "diwali-cards",
    "christmas-cards",
    "new-year-cards",
    "thanksgiving-cards",
    "halloween-cards",
    "freedom-day-cards",
  ]);
  const familyLike = new Set([
    "mothers-day-cards",
    "fathers-day-cards",
    "baby-shower-cards",
    "new-baby-cards",
    "thank-you-cards",
    "thinking-of-you-cards",
    "get-well-cards",
    "sympathy-cards",
    "easter-cards",
    "retirement-cards",
  ]);

  if (weddingLike.has(categorySlug)) {
    return ["/samples/wedding.webp", "/samples/family.webp", "/samples/festive.webp", "/samples/birthday.webp"];
  }
  if (festiveLike.has(categorySlug)) {
    return ["/samples/festive.webp", "/samples/family.webp", "/samples/birthday.webp", "/samples/wedding.webp"];
  }
  if (familyLike.has(categorySlug)) {
    return ["/samples/family.webp", "/samples/wedding.webp", "/samples/birthday.webp", "/samples/festive.webp"];
  }
  return ["/samples/birthday.webp", "/samples/festive.webp", "/samples/family.webp", "/samples/wedding.webp"];
}

export function getDefaultParticleEffect(template: VideoTemplate): ReelEffectOverlay {
  if (template.categorySlug === "birthday-cards" && template.id === "birthday-confetti-celebration") {
    return "balloons";
  }
  return template.effect;
}

export function createDefaultSlidesForTemplate(template: VideoTemplate): VideoSlide[] {
  const samples = getSamplePhotosForCategory(template.categorySlug);
  return [
    {
      id: "slide-1",
      photos: [samples[0]],
      layout: "framed",
      headline: template.defaultHeadline,
      subtext: template.defaultName,
      durationSec: 3.2,
      motion: "zoom-in",
    },
    {
      id: "slide-2",
      photos: [samples[1], samples[2]],
      layout: "split-v",
      headline: "Favourite Memories",
      subtext: template.defaultMessage,
      durationSec: 3.4,
      motion: "pan-right",
    },
    {
      id: "slide-3",
      photos: [samples[0], samples[1], samples[2]],
      layout: "collage-3",
      headline: template.defaultHeadline,
      subtext: template.defaultFrom || template.defaultName,
      durationSec: 3.4,
      motion: "zoom-out",
    },
  ];
}
