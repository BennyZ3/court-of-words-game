const meaning: Record<string, string> = {
  c: "in place",
  m: "in the word, elsewhere",
  a: "not in the word",
};
/** A guess in the feed: coloured letter by letter, or with its matching opening picked out. */
export function GuessWord({
  text,
  marks,
  match,
}: {
  text: string;
  marks?: string | undefined;
  match: number;
}) {
  if (!marks)
    return (
      <span className="guess-word">
        <b>{text.slice(0, match)}</b>
        {text.slice(match)}
      </span>
    );
  return (
    <span
      className="guess-word marked"
      role="img"
      aria-label={`${text}: ${[...text].map((letter, index) => `${letter} ${meaning[marks[index]!]}`).join(", ")}`}
    >
      {[...text].map((letter, index) => (
        <i key={index} data-mark={marks[index]}>
          {letter}
        </i>
      ))}
    </span>
  );
}
