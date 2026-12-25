import { useState } from "react";
import { BookOpen } from "lucide-react";
import dictionaryNotice from "an-array-of-english-words/license?raw";
import { definitions } from "@/lib/court/words";

export function Lexicon({ word }: { word: string }) {
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const items: unknown = JSON.parse(localStorage.getItem("court-lexicon") ?? "[]");
      return Array.isArray(items)
        ? items.filter((item) => typeof item === "string" && Object.hasOwn(definitions, item))
        : [];
    } catch {
      return [];
    }
  });
  const [failed, setFailed] = useState(false);
  function toggle() {
    const next = saved.includes(word) ? saved.filter((item) => item !== word) : [word, ...saved];
    try {
      localStorage.setItem("court-lexicon", JSON.stringify(next));
      setSaved(next);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return (
    <div className="local-books">
      {definitions[word] && (
        <button className="text-button" onClick={toggle}>
          <BookOpen size={16} />
          {saved.includes(word) ? "Remove from Royal Lexicon" : "Save to Royal Lexicon"}
        </button>
      )}
      {failed && <p role="status">Device storage unavailable.</p>}
      {saved.length > 0 && (
        <details>
          <summary>Royal Lexicon ({saved.length})</summary>
          {saved.map((item) => (
            <p key={item}>
              <strong>{item}</strong> · {definitions[item]}
            </p>
          ))}
        </details>
      )}
      <details>
        <summary>Word sources and licence</summary>
        <p>Clues for typed-in words come from Datamuse, using Wiktionary (CC BY-SA) and WordNet.</p>
        <small>{dictionaryNotice}</small>
      </details>
    </div>
  );
}
