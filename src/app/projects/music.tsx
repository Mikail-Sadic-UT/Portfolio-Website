import { useRef } from "react";
import styles from "./music.module.css";
import { tracks, scores, performances } from "@/content/music";

function Recordings() {
  const playing = useRef<HTMLAudioElement | null>(null);

  return tracks.map(({ title, text, src }) => (
    <div className={styles.track} key={title}>
      <div>
        <h5>{title}</h5>
        <p>{text}</p>
      </div>
      <audio controls preload="none" aria-label={title} src={src}
        onPlay={({ currentTarget }) => {
          if (playing.current !== currentTarget) playing.current?.pause();
          playing.current = currentTarget;
        }} />
    </div>
  ));
}

export function Music() {
  return (
    <div className={styles.music}>
      <h4>Electronic compositions</h4>
      <Recordings />

      <h4>Sheet music</h4>
      <p>You can listen to both arrangements on <a href="https://musescore.com/user/31952355" target="_blank" rel="noopener noreferrer">MuseScore ↗</a>.</p>
      <div className={styles.pair}>
        {scores.map(({ title, id }) => (
          <div key={id}>
            <h5><a href={`https://drive.google.com/file/d/${id}/view`} target="_blank" rel="noopener noreferrer">{title} ↗</a></h5>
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
            <h5><a href={href} target="_blank" rel="noopener noreferrer">{title} ↗</a></h5>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
