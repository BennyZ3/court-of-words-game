import { Fragment } from "react";
import { Crown } from "lucide-react";
import type { Player } from "@/lib/court/sample";
import { Avatar } from "./Avatar";

/** Marks the first solve, then your own, without ever showing the word. */
export function SolvedBanner({
  winner,
  face,
  solved,
  guessing,
  over = false,
}: {
  winner: string;
  /** Whoever the banner names. Left out when only their house may be known. */
  face?: Player | undefined;
  solved: boolean;
  /** Whether this player can still solve it. */
  guessing: boolean;
  /** Whether nobody is left to guess. */
  over?: boolean;
}) {
  return (
    // The flash sits outside the banner, whose own animation would otherwise confine it.
    <Fragment key={solved ? "you" : "first"}>
      <div className="solved-banner">
        {face ? <Avatar player={face} mood="delighted" /> : <Crown size={20} />}
        <strong>{solved ? "You solved it!" : `${winner} solved it!`}</strong>
        <span>
          {over
            ? "On to the reveal."
            : solved
              ? "Keep it secret."
              : guessing
                ? "Quick, you still can too."
                : "Final guesses."}
        </span>
      </div>
      <i className="solved-glow" aria-hidden="true" />
    </Fragment>
  );
}
