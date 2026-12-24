import { useEffect, useRef } from "react";
import { usePreferences } from "../settings";
import styles from "./music.module.css";

type Playback = { audio: HTMLAudioElement | null; analyser: AnalyserNode | null };

function Scope({ audio, analyser, reduced }: Playback & { reduced: boolean }) {
  const trace = useRef<SVGPathElement>(null);
  const spectrum = useRef<SVGPathElement>(null);
  const tips = useRef<SVGPathElement>(null);
  useEffect(() => {
    const samples = new Float32Array(analyser?.fftSize ?? 0);
    const frequencies = new Float32Array(analyser?.frequencyBinCount ?? 0);
    // Keep individual bass bins and group progressively wider ranges up to 16 kHz.
    const limit = analyser ? Math.min(frequencies.length, Math.floor(16000 * analyser.fftSize / analyser.context.sampleRate)) : 0;
    const edges = Array.from({ length: 81 }, (_, i) => i + Math.round((limit - 80) * (i / 80) ** 3));
    const heights = new Float32Array(80);
    let frame = 0;
    let previous = -Infinity;
    function draw(time: number) {
      if (!reduced && !audio?.paused) frame = requestAnimationFrame(draw);
      const elapsed = time - previous;
      if (elapsed < (analyser ? 16 : 32)) return;
      previous = time;
      const live = audio && analyser;
      live?.getFloatTimeDomainData(samples);
      if (live) {
        live.getFloatFrequencyData(frequencies);
        let bars = "";
        let caps = "";
        // Follow attacks immediately, then ease back between beats.
        const release = reduced ? 0 : Math.exp(-elapsed / 75);
        for (let i = 0; i < 80; i++) {
          let peak = -88;
          for (let bin = edges[i]; bin < edges[i + 1]; bin++) peak = Math.max(peak, frequencies[bin]);
          const target = Math.min(144, (peak + 88) * 2);
          heights[i] = target + Math.max(0, heights[i] - target) * release;
          const height = Math.round(heights[i]);
          if (height) bars += `M${i * 6 + 3} 160v-${height}`;
          if (height > 5) caps += `M${i * 6 + 1} ${160 - height}h4`;
        }
        spectrum.current?.setAttribute("d", bars);
        tips.current?.setAttribute("d", caps);
      }
      // Trigger on a rising zero crossing so sustained tones stay readable.
      let start = 0;
      while (live && start < 512 && !(samples[start] <= 0 && samples[start + 1] > 0)) start++;
      let path = "";
      for (let x = 0; x <= 480; x++) {
        // Boost quiet passages visually and roll off loud peaks near the edges.
        const value = live
          ? Math.tanh(samples[start + Math.round(x * 3.125)] * 8.75)
          : .9 * Math.sin(x * Math.PI / 51.2 - time / 950);
        const y = 80 - value * 72;
        path += (x ? "L" : "M") + x + " " + y.toFixed(1);
      }
      trace.current?.setAttribute("d", path);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      previous = -Infinity;
      draw(performance.now());
    }
    refresh();
    audio?.addEventListener("play", refresh);
    if (reduced) audio?.addEventListener("timeupdate", refresh);
    return () => {
      cancelAnimationFrame(frame);
      audio?.removeEventListener("play", refresh);
      audio?.removeEventListener("timeupdate", refresh);
    };
  }, [audio, analyser, reduced]);

  return (
    <svg viewBox="0 0 480 160" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor">
      <defs>
        <linearGradient id="scope-spectrum" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="160" y2="16">
          <stop stopColor="currentColor" stopOpacity=".08" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".42" />
        </linearGradient>
        <pattern id="scope-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 20V0H20" opacity=".35" />
        </pattern>
      </defs>
      <rect width="480" height="160" fill="url(#scope-grid)" stroke="none" />
      <path ref={spectrum} stroke="url(#scope-spectrum)" strokeWidth="4" />
      <path ref={tips} strokeWidth="1.5" opacity=".55" />
      <path d="M0 80H480M240 0V160" opacity=".45" />
      <path d="M0 80H480M240 0V160" strokeDasharray="1 9" strokeWidth="5" opacity=".65" />
      <path ref={trace} className={styles.trace} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function MusicDisplay({ audio, analyser }: Playback) {
  const { motion } = usePreferences();
  const reduced = motion === "Reduced";
  return (
    <section className={styles.display} aria-label="Oscilloscope and frequency spectrum">
      <Scope audio={audio} analyser={analyser} reduced={reduced} />
      <div className={styles.caption}>
        <span>{audio?.getAttribute("aria-label") ?? "Preview"}</span>
        <span>{analyser ? "Waveform + spectrum" : "Sine wave"}</span>
      </div>
    </section>
  );
}
