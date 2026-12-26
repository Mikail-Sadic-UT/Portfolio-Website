import { useEffect, useRef, useState, type ReactNode } from "react";
import { MusicDisplay } from "./music-display";
import styles from "./music.module.css";
import { tracks, scores, performances } from "@/content/music";

export function Music({ children }: { children: ReactNode }) {
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const context = useRef<AudioContext | null>(null);
  const connected = useRef(new WeakSet<HTMLAudioElement>());

  useEffect(() => () => { void context.current?.close(); }, []);

  async function play(player: HTMLAudioElement) {
    if (player !== audio) audio?.pause();
    setAudio(player);
    // Keep native playback available until the browser permits Web Audio.
    try {
      const ctx = context.current ??= new AudioContext();
      if (ctx.state === "suspended") await ctx.resume();
      if (ctx.state !== "running" || player.paused || connected.current.has(player)) return;
      const meter = analyser ?? new AnalyserNode(ctx, { smoothingTimeConstant: .35 });
      if (!analyser) meter.connect(ctx.destination);
      ctx.createMediaElementSource(player).connect(meter);
      connected.current.add(player);
      setAnalyser(meter);
    } catch {
      // Keep the idle trace if audio analysis is unavailable.
    }
  }

  return (
    <>
      <div className="project" data-demo="music">
        {children}
        <MusicDisplay audio={audio} analyser={analyser} />
      </div>
      <div className={styles.music}>
        <h4>Electronic compositions</h4>
        {tracks.map(({ title, year, text, src }) => (
          <div className={styles.track} key={title}>
            <div>
              <h5>{title} <time className={styles.trackYear} dateTime={year}>{year}</time></h5>
              <p>{text}</p>
            </div>
            <audio controls preload="none" aria-label={title} src={src}
              onPlay={event => void play(event.currentTarget)} />
          </div>
        ))}

        <h4>Sheet music</h4>
        <p>You can listen to both arrangements on <a className="text-link" href="https://musescore.com/user/31952355" target="_blank" rel="noopener noreferrer">MuseScore ↗</a>.</p>
        <div className={styles.pair}>
          {scores.map(({ title, id }) => (
            <div key={id}>
              <h5><a className="text-link" href={`https://drive.google.com/file/d/${id}/view`} target="_blank" rel="noopener noreferrer">{title} ↗</a></h5>
              <iframe className={styles.score} title={`${title} sheet music`} loading="lazy"
                src={`https://drive.google.com/file/d/${id}/preview`} allowFullScreen />
            </div>
          ))}
        </div>

        <h4>Saxophone performances</h4>
        <div className={styles.pair}>
          {performances.map(({ title, text, src, href }) => (
            <div key={title}>
              <iframe className={styles.video} title={title} src={src} loading="lazy" allowFullScreen />
              <h5><a className="text-link" href={href} target="_blank" rel="noopener noreferrer">{title} ↗</a></h5>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
