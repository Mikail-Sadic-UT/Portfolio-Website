import { useEffect, useState } from "react";
import { Circuit } from "./art";
import { GlitchText } from "./glitch-text";
import type { contacts } from "@/content/site";

type ContactProps = {
  item: typeof contacts[number];
  actionRef: (node: HTMLElement | null) => void;
  selected: boolean;
};

export function ContactPreview({ item, actionRef, selected }: ContactProps) {
  const [feedback, setFeedback] = useState<{ phase: "copied" | "error" | "return"; id: number } | null>(null);
  useEffect(() => {
    if (!feedback || feedback.phase === "return") return;
    const timer = window.setTimeout(() => {
      setFeedback(feedback.phase === "copied" ? { phase: "return", id: feedback.id } : null);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(item.description);
      setFeedback({ phase: "copied", id: Date.now() });
    } catch {
      setFeedback({ phase: "error", id: Date.now() });
    }
  }

  return (
    <>
      <div className="contact-address">{item.description}</div>
      <div className="contact-action" data-selected={selected}>
        <Circuit compact />
        {item.href ? (
          <a className="text-link" ref={actionRef} href={item.href} target="_blank" rel="noopener noreferrer">
            <GlitchText text={`Open ${item.name} ↗`} />
          </a>
        ) : (
          <button className="text-link" ref={actionRef} type="button" onClick={copyEmail} aria-live="polite">
            {!feedback ? <GlitchText text="Copy email" /> : feedback.phase === "error" ? "Select the address to copy" : (
              <span className="copy-label" data-phase={feedback.phase} key={feedback.phase + feedback.id}>
                {feedback.phase === "copied" ? "Copied!" : "Copy email"}
                <span aria-hidden="true" />
              </span>
            )}
          </button>
        )}
        <Circuit compact />
      </div>
    </>
  );
}
