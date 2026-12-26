import { assists, helps, needsColourClues, type Assists } from "@/lib/court/engine";
import { assistHelp } from "@/lib/court/hints";

/** The host's choices of extra help for guessers. */
export function AssistOptions({
  chosen,
  onChange,
}: {
  chosen: Assists;
  onChange: (change: Assists) => void;
}) {
  const on = assists.filter((name) => helps(chosen, name)).length;
  return (
    <details className="assist-options">
      <summary>
        Guesser assistance <span>{on ? `${on} on` : "Off"}</span>
      </summary>
      {assists.map((name) => {
        const [title, effect] = assistHelp[name];
        const linked = needsColourClues(name);
        return (
          <label key={name} className={linked ? "linked" : ""}>
            <input
              type="checkbox"
              checked={helps(chosen, name)}
              disabled={linked && !chosen.colourClues}
              onChange={(event) => onChange({ [name]: event.target.checked })}
            />
            <span>
              <strong>{title}</strong>
              {linked && <em>Needs Colour clues</em>}
              <small>{effect}</small>
            </span>
          </label>
        );
      })}
    </details>
  );
}

/** Letters still to place, then letters ruled out. */
export function LetterNotes({ notes }: { notes: { misplaced: string[]; absent: string[] } }) {
  const { misplaced, absent } = notes;
  if (!misplaced.length && !absent.length) return null;
  return (
    <p
      className="letter-notes"
      role="img"
      aria-label={`Still to place: ${misplaced.join(", ") || "none"}. Not in the word: ${absent.join(", ") || "none"}.`}
    >
      {misplaced.map((letter) => (
        <i key={letter} data-mark="m">
          {letter}
        </i>
      ))}
      {absent.map((letter) => (
        <i key={letter} data-mark="a">
          {letter}
        </i>
      ))}
    </p>
  );
}
