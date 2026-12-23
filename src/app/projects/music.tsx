import { useRef } from "react";
import styles from "./music.module.css";

const tracks = [
  {
    title: "Return",
    text: "This one took me the longest. I spent a lot of time on the chord progressions, figuring out which instruments should play each part and getting the mix right.",
  },
  {
    title: "Absense",
    text: "I wanted to try something slower and play around with chords I wouldn’t normally use. A lot of the inspiration came from C418.",
  },
  {
    title: "Cut",
    text: "Almost everything you hear is a release-cut piano. I liked the glitchy sound it made when I let go of a key, so I wrote a short piece around it.",
  },
];

const scores = [
  { title: "AnimA", id: "1giSplN0qk6hIXWgs7Ko7nNWbwRsKBKDh" },
  { title: "Bad Piggies Sax", id: "1eiKmMs6nFXgGLW19w0vjJMv4vssDkNWs" },
];

const performances = [
  {
    title: "Western International Band Clinic",
    text: "Seattle. I’m playing bari sax on the far right.",
    src: "https://www.youtube-nocookie.com/embed/qJL3ZRxNpnE?start=450",
    href: "https://youtu.be/qJL3ZRxNpnE?t=450",
  },
  {
    title: "Jupiter · Gustav Holst",
    text: "UT Saxophone Ensemble in Austin. This time I’m on the far left.",
    src: "https://drive.google.com/file/d/1Lsxy2UBw7-k_vzwtfRezsLpMWbwdEYAQ/preview",
    href: "https://drive.google.com/file/d/1Lsxy2UBw7-k_vzwtfRezsLpMWbwdEYAQ/view",
  },
];

function Recordings() {
  const playing = useRef<HTMLAudioElement | null>(null);

  return tracks.map(({ title, text }) => (
    <div className={styles.track} key={title}>
      <div>
        <h5>{title}</h5>
        <p>{text}</p>
      </div>
      <audio controls preload="none" aria-label={title} src={`/music/${title.toLowerCase()}.mp3`}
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
