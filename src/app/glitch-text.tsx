import { Fragment } from "react";

const symbols = "⋄⌁+∕⋮×⟩∷";

export function GlitchText({ text }: { text: string }) {
  const step = Math.min(11, 410 / text.length);

  return (
    <span className="decode">
      <span className="transcript">{text}</span>
      <span aria-hidden="true">
        {Array.from(text.matchAll(/\S+/g), ({ 0: word, index }) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <span className="word">
              {Array.from(word, (letter, offset) => {
                const position = index + offset;
                return (
                  <span
                    key={offset}
                    className="letter"
                    style={{ animationDelay: `${position * step}ms` }}
                    data-symbol={symbols[(position * 5) % symbols.length]}
                    data-shift={symbols[(position * 3 + 1) % symbols.length]}
                  >{letter}</span>
                );
              })}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
