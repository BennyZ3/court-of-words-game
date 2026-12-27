import type { ReactNode } from "react";
import { RotateCcw, X } from "lucide-react";
import type { useGuessBox } from "./useGuessBox";

/** The line above a guess: its label, or a button for the starting letters, and one to clear it. */
export function GuessTools({
  box,
  prefix,
  fill,
  clear,
  children,
}: {
  box: ReturnType<typeof useGuessBox>;
  prefix: string;
  fill: () => void;
  clear: () => void;
  children: ReactNode;
}) {
  return (
    // Keeps the phone keyboard open while a button is pressed.
    <div className="guess-tools" onMouseDown={(event) => event.preventDefault()}>
      {box.offer ? (
        <button type="button" className="reset-draft" onClick={fill}>
          <RotateCcw size={12} /> Use {prefix}
        </button>
      ) : (
        children
      )}
      {box.text && (
        <button type="button" className="clear-draft" aria-label="Clear guess" onClick={clear}>
          <X size={12} /> Clear
        </button>
      )}
    </div>
  );
}
