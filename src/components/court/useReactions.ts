import { useEffect, useRef, useState } from "react";
import type { Mood } from "./Avatar";

type Entry = { key: number; id: string; kind: string; found?: number | undefined };
const lasts = 2500;
/** Briefly changes the face of anyone who has just guessed: delighted if it uncovered letters. */
export function useReactions(entries: Entry[]) {
  const newest = entries.at(-1)?.key ?? -1;
  const latest = useRef(entries);
  // Guesses made before this screen opened are old news.
  const seen = useRef(newest);
  const [reactions, setReactions] = useState<Record<string, { mood: Mood; key: number }>>({});
  useEffect(() => {
    latest.current = entries;
  });
  useEffect(() => {
    const fresh = latest.current.filter(
      (entry) => entry.key > seen.current && entry.kind === "guess",
    );
    seen.current = newest;
    if (!fresh.length) return;
    setReactions((current) => ({
      ...current,
      ...Object.fromEntries(
        fresh.map(({ id, key, found }) => [id, { mood: found ? "delighted" : "focused", key }]),
      ),
    }));
    // Left running when another guess arrives, or the earlier face would never relax.
    setTimeout(
      () =>
        setReactions((current) =>
          Object.fromEntries(Object.entries(current).filter(([, { key }]) => key > newest)),
        ),
      lasts,
    );
  }, [newest]);
  return (id: string): Mood | undefined => reactions[id]?.mood;
}
