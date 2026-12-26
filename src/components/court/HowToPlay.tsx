import { levelBonus } from "@/lib/court/engine";
import { useRef } from "react";
import { CircleHelp } from "lucide-react";
import { summary } from "@/lib/court/hints";
import { Btn } from "./CourtPreview";

/** The whole game on one phone-sized page. */
export function HowToPlay() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="text-button help-button"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          // Opening focuses the button at the end, which would scroll past the start.
          dialog.current?.scrollTo(0, 0);
        }}
      >
        <CircleHelp size={16} /> How to play
      </button>
      <dialog className="decree-guide how-to-play" ref={dialog} aria-labelledby="help-heading">
        <h2 id="help-heading">How to play</h2>
        <p>{summary}</p>
        <section>
          <strong>Guess</strong>
          <p>
            Type any word that starts with the letters shown. Matching letters are revealed to
            everyone. If the secret is CANDLE, guessing CASTLE reveals <b>CA</b>.
          </p>
          <p>
            You have two minutes. The word’s length appears after 45 seconds, and its last letter
            with 10 seconds left.
          </p>
        </section>
        <section>
          <strong>Guesser assistance</strong>
          <p>
            The host can switch on extra help, listed in the lobby. With Colour clues, every letter
            you guess is coloured. <i data-mark="c">Green</i> is in the right place and turns over
            on the board, <i data-mark="m">gold</i> is in the word but elsewhere, and{" "}
            <i data-mark="a">grey</i> isn’t in it.
          </p>
        </section>
        <section>
          <strong>Score</strong>
          <p>
            Each new letter is worth 10 points, plus 10 more for finding three or more at once.
            Solving first earns 100. Everyone else then has 10 seconds to solve it too, for 40 to 80
            points. In The Royal Oracle and Rival Houses, harder words are worth more: {levelBonus}%
            extra for each level above Familiar.
          </p>
        </section>
        <section>
          <strong>Wear the crown</strong>
          <p>
            Choose the secret word, then earn points for every second it survives. Play a Royal
            Decree to give everyone a clue: you earn points faster, plus a bonus if nobody solves
            the word before its timer ends.
          </p>
        </section>
        <Btn onClick={() => dialog.current?.close()}>Got it</Btn>
      </dialog>
    </>
  );
}
