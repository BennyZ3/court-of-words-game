import { Fragment } from "react";
import { Crown } from "lucide-react";

/** Marks the first solve, then your own, without ever showing the word. */
export function SolvedBanner({
  winner,
  solved,
  guessing,
}: {
  winner: string;
  solved: boolean;
  /** Whether this player can still solve it. */
  guessing: boolean;
}) {
  return (
    // The flash sits outside the banner, whose own animation would otherwise confine it.
    <Fragment key={solved ? "you" : "first"}>
      <div className="solved-banner">
        <Crown size={20} />
        <strong>{solved ? "You solved it!" : `${winner} solved it!`}</strong>
        <span>
          {solved ? "Keep it secret." : guessing ? "Quick, you still can too." : "Final guesses."}
        </span>
      </div>
      <i className="solved-glow" aria-hidden="true" />
    </Fragment>
  );
}
