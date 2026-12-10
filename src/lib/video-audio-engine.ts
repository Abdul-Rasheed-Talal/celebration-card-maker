import type { BuiltInTrackId, ReelAudioConfig } from "./video-reel-types";

type AudioCtxCtor = typeof AudioContext;

function getAudioContextCtor(): AudioCtxCtor | null {
  if (typeof window === "undefined") return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: AudioCtxCtor }).webkitAudioContext ||
    null
  );
}

/**
 * Schedules a rich polyphonic Web Audio musical loop onto `destination` for `durationSec`.
 * Works both for live playback (`ctx.destination`) AND video recording (`MediaStreamAudioDestinationNode`).
 */
export function scheduleBuiltInTrack(
  ctx: AudioContext,
  destination: AudioNode,
  track: BuiltInTrackId,
  durationSec: number,
  volume = 0.75,
): void {
  if (track === "silent" || volume <= 0.01) return;

  const master = ctx.createGain();
  master.gain.setValueAtTime(Math.max(0.01, Math.min(1, volume)) * 0.45, ctx.currentTime);
  master.connect(destination);

  const patterns: Record<
    Exclude<BuiltInTrackId, "silent">,
    { loopLen: number; lead: [number, number, number][]; chords: [number[], number, number][]; pulse?: boolean }
  > = {
    birthday: {
      loopLen: 6.0,
      lead: [
        [261.63, 0.05, 0.25], [261.63, 0.35, 0.2], [293.66, 0.6, 0.45],
        [261.63, 1.1, 0.45], [349.23, 1.6, 0.45], [329.63, 2.1, 0.8],
        [261.63, 3.05, 0.25], [261.63, 3.35, 0.2], [293.66, 3.6, 0.45],
        [261.63, 4.1, 0.45], [392.0, 4.6, 0.45], [349.23, 5.1, 0.85],
      ],
      chords: [
        [[130.81, 196.0, 261.63], 0.0, 1.9],
        [[174.61, 220.0, 261.63], 2.0, 1.9],
        [[196.0, 246.94, 293.66], 4.0, 1.9],
      ],
    },
    upbeat: {
      loopLen: 4.0,
      pulse: true,
      lead: [
        [523.25, 0.0, 0.22], [659.25, 0.5, 0.22], [783.99, 1.0, 0.32], [659.25, 1.5, 0.25],
        [587.33, 2.0, 0.22], [659.25, 2.5, 0.22], [783.99, 3.0, 0.38], [880.0, 3.5, 0.42],
      ],
      chords: [
        [[130.81, 164.81, 196.0], 0.0, 1.0],
        [[174.61, 220.0, 261.63], 1.0, 1.0],
        [[146.83, 174.61, 220.0], 2.0, 1.0],
        [[196.0, 246.94, 293.66], 3.0, 1.0],
      ],
    },
    celebration: {
      loopLen: 4.0,
      pulse: true,
      lead: [
        [329.63, 0.05, 0.3], [392.0, 0.4, 0.3], [523.25, 0.8, 0.55],
        [493.88, 1.5, 0.3], [523.25, 1.85, 0.65], [659.25, 2.6, 0.6], [783.99, 3.25, 0.7],
      ],
      chords: [
        [[130.81, 196.0, 261.63], 0.0, 2.0],
        [[196.0, 246.94, 329.63], 2.0, 2.0],
      ],
    },
    warm: {
      loopLen: 4.8,
      lead: [
        [261.63, 0.1, 0.55], [329.63, 0.7, 0.55], [392.0, 1.3, 0.65],
        [523.25, 2.05, 0.8], [493.88, 2.95, 0.65], [392.0, 3.7, 0.95],
      ],
      chords: [
        [[130.81, 164.81, 196.0], 0.0, 2.3],
        [[174.61, 220.0, 261.63], 2.4, 2.3],
      ],
    },
    lofi: {
      loopLen: 4.8,
      pulse: true,
      lead: [
        [329.63, 0.2, 0.5], [392.0, 0.9, 0.5], [440.0, 1.6, 0.6],
        [392.0, 2.5, 0.5], [329.63, 3.2, 0.55], [293.66, 3.9, 0.75],
      ],
      chords: [
        [[146.83, 174.61, 220.0, 261.63], 0.0, 2.3],
        [[130.81, 164.81, 196.0, 246.94], 2.4, 2.3],
      ],
    },
    peaceful: {
      loopLen: 4.8,
      lead: [
        [293.66, 0.1, 0.65], [349.23, 0.85, 0.65], [440.0, 1.6, 0.75],
        [523.25, 2.45, 0.85], [440.0, 3.45, 1.1],
      ],
      chords: [
        [[146.83, 220.0, 293.66], 0.0, 2.3],
        [[174.61, 220.0, 261.63], 2.4, 2.3],
      ],
    },
  };

  const p = patterns[track] ?? patterns.warm;
  const now = ctx.currentTime;
  const loops = Math.max(1, Math.ceil(durationSec / p.loopLen));

  for (let loop = 0; loop < loops; loop += 1) {
    const base = now + loop * p.loopLen;

    // Warm chord pad
    for (const [freqs, start, dur] of p.chords) {
      if (loop * p.loopLen + start >= durationSec) continue;
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, base + start);
        g.gain.setValueAtTime(0.0001, base + start);
        g.gain.exponentialRampToValueAtTime(0.08, base + start + 0.15);
        g.gain.exponentialRampToValueAtTime(0.0001, base + start + dur);
        osc.connect(g);
        g.connect(master);
        osc.start(base + start);
        osc.stop(base + start + dur + 0.05);
      }
    }

    // Bell/piano lead
    for (const [freq, start, dur] of p.lead) {
      if (loop * p.loopLen + start >= durationSec) continue;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, base + start);
      g.gain.setValueAtTime(0.0001, base + start);
      g.gain.exponentialRampToValueAtTime(0.22, base + start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, base + start + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(base + start);
      osc.stop(base + start + dur + 0.05);
    }

    // Soft rhythmic beat thump for upbeat/celebration/lofi tracks
    if (p.pulse) {
      for (let b = 0; b < p.loopLen; b += 0.5) {
        if (loop * p.loopLen + b >= durationSec) continue;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(115, base + b);
        osc.frequency.exponentialRampToValueAtTime(42, base + b + 0.11);
        g.gain.setValueAtTime(0.0001, base + b);
        g.gain.exponentialRampToValueAtTime(0.26, base + b + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, base + b + 0.14);
        osc.connect(g);
        g.connect(master);
        osc.start(base + b);
        osc.stop(base + b + 0.16);
      }
    }
  }
}

/**
 * Live audio player for the Reel Studio (supports BOTH custom uploaded songs AND built-in tracks).
 */
export function startReelPlaybackAudio(
  config: ReelAudioConfig,
  durationSec: number,
  fromTimelineSec = 0,
): () => void {
  if (config.mode === "silent" || config.volume <= 0.01) {
    return () => {};
  }

  if (config.mode === "custom" && config.customAudioUrl) {
    const audio = new Audio(config.customAudioUrl);
    audio.volume = Math.max(0, Math.min(1, config.volume));
    audio.loop = true;
    const seekTo = Math.max(0, config.startOffsetSec + fromTimelineSec);
    audio.addEventListener(
      "loadedmetadata",
      () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = seekTo % audio.duration;
        }
        void audio.play().catch(() => {});
      },
      { once: true },
    );
    audio.currentTime = seekTo;
    void audio.play().catch(() => {});
    return () => {
      audio.pause();
      audio.src = "";
    };
  }

  const AudioCtx = getAudioContextCtor();
  if (!AudioCtx) return () => {};
  const ctx = new AudioCtx();
  scheduleBuiltInTrack(ctx, ctx.destination, config.builtinTrack, durationSec, config.volume);
  return () => {
    void ctx.close().catch(() => {});
  };
}

/**
 * Prepares an AudioContext + MediaStreamAudioDestinationNode so MediaRecorder
 * bakes the user's chosen song (custom MP3/WAV/M4A OR built-in synth) straight into the exported video!
 */
export async function createRecordingAudioTrack(
  config: ReelAudioConfig,
  durationSec: number,
): Promise<{ track: MediaStreamTrack | null; cleanup: () => void }> {
  if (config.mode === "silent" || config.volume <= 0.01) {
    return { track: null, cleanup: () => {} };
  }

  const AudioCtx = getAudioContextCtor();
  if (!AudioCtx) return { track: null, cleanup: () => {} };

  const ctx = new AudioCtx();
  const dest = ctx.createMediaStreamDestination();

  try {
    if (config.mode === "custom" && config.customAudioUrl) {
      const response = await fetch(config.customAudioUrl);
      const arrayBuffer = await response.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuffer);
      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.loop = true;
      const gain = ctx.createGain();
      gain.gain.value = Math.max(0, Math.min(1, config.volume));
      source.connect(gain);
      gain.connect(dest);
      // Also route quietly to speakers or keep clean — keep silent during capture to avoid echo
      const offset = decoded.duration > 0 ? config.startOffsetSec % decoded.duration : 0;
      source.start(ctx.currentTime, offset, durationSec + 0.25);

      const audioTrack = dest.stream.getAudioTracks()[0] ?? null;
      return {
        track: audioTrack,
        cleanup: () => {
          try {
            source.stop();
          } catch {
            // ignore
          }
          void ctx.close().catch(() => {});
        },
      };
    }

    scheduleBuiltInTrack(ctx, dest, config.builtinTrack, durationSec + 0.2, config.volume);
    const audioTrack = dest.stream.getAudioTracks()[0] ?? null;
    return {
      track: audioTrack,
      cleanup: () => {
        void ctx.close().catch(() => {});
      },
    };
  } catch {
    void ctx.close().catch(() => {});
    return { track: null, cleanup: () => {} };
  }
}
