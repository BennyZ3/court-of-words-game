import { useEffect, useRef, useState } from "react";
import { settle, type Growth } from "@/lib/court/typing";

/**
 * The guess box. It shows the opening until the player types, and from then on only the player
 * changes it: solved letters never rewrite a guess, and an emptied box stays empty.
 * When guesses are `free` to begin with any letter it starts empty, but still offers the opening.
 */
export function useGuessBox(prefix: string, free = false) {
  const opening = free ? "" : prefix;
  /** What the player typed, or null while the box is untouched. */
  const [draft, setDraft] = useState<string | null>(null);
  const shown = useRef(opening);
  const growth = useRef<Growth | null>(null);
  /** A guess on its way to the court. */
  const sending = useRef("");
  useEffect(() => {
    growth.current = { from: shown.current, to: opening, at: performance.now() };
    shown.current = opening;
  }, [opening]);
  return {
    draft,
    text: draft ?? opening,
    /** Whether to offer the opening, because the box doesn't begin with it. */
    offer: !(draft ?? opening).toUpperCase().startsWith(prefix),
    /** Takes the box's new contents and returns what it will hold. */
    type(value: string) {
      const next = settle(value, {
        opening,
        sending: sending.current,
        growth: draft === null ? growth.current : null,
        now: performance.now(),
      });
      sending.current = "";
      setDraft(next);
      return next;
    },
    /** Puts the opening in the box. */
    fill() {
      sending.current = "";
      setDraft(free ? prefix : null);
    },
    /** Empties the box, starting letters included. */
    clear() {
      sending.current = "";
      setDraft("");
    },
    /** Back to an untouched box. */
    reset() {
      sending.current = "";
      setDraft(null);
    },
    /** Marks the current guess as sent. Call the result once the court has answered. */
    dispatch() {
      sending.current = draft ?? "";
      return (accepted: boolean) => {
        sending.current = "";
        if (accepted) setDraft((current) => (current === draft ? null : current));
      };
    },
  };
}
