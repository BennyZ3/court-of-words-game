import { useRef } from "react";
import {
  BookOpen,
  Ruler,
  WholeWord,
  Flag,
  ArrowRight,
  ChevronsRight,
  ListChecks,
  Tags,
  Sunrise,
  BookMarked,
  Dices,
} from "lucide-react";
import { decrees, maxPointsPerSecond, type Card } from "@/lib/court/engine";
import { Btn } from "./CourtPreview";

const cardFaces = {
  category: [Tags, "Show category"],
  early: [Sunrise, "Show length in first 10s"],
  definition: [BookMarked, "Show definition"],
  random: [Dices, "Show a random letter"],
  length: [Ruler, "Show length"],
  vowels: [WholeWord, "Count vowels"],
  last: [Flag, "Show last letter"],
  next: [ArrowRight, "Show next letter"],
  double: [ChevronsRight, "Show next two letters"],
  both: [ListChecks, "Show length & vowel count"],
} as const;

export type CardState = { status: string; enabled: boolean };
export function DecreeHand({
  cards,
  state,
  play,
}: {
  cards: Card[];
  state?: (card: Card) => CardState;
  play?: (card: Card) => void;
}) {
  return (
    <div className="decree-hand">
      {cards.map((card) => {
        const [Icon, description] = cardFaces[card];
        const { name, effect, reward, seconds } = decrees[card];
        const { status = "", enabled = false } = state?.(card) ?? {};
        const face = (
          <>
            <Icon size={21} aria-hidden="true" />
            <strong>{name}</strong>
            <span>{description}</span>
            <b>{status || `+${reward} · ${seconds}s`}</b>
          </>
        );
        return play ? (
          <button
            type="button"
            key={card}
            className="decree-card"
            title={effect}
            disabled={!enabled}
            onClick={() => play(card)}
          >
            {face}
          </button>
        ) : (
          <div key={card} className="decree-card">
            {face}
          </div>
        );
      })}
    </div>
  );
}

export function DecreeGuide({ cards }: { cards: Card[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="decree-help"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <BookOpen size={15} /> Decree guide
      </button>
      <dialog className="decree-guide" ref={dialog} aria-labelledby="decree-heading">
        <h2 id="decree-heading">Royal Decrees</h2>
        <p>
          Play up to two, one at a time. Each clue is public and raises your scoring rate
          immediately, up to {maxPointsPerSecond} points per second. Earn the bonus only if nobody
          solves before the timer ends.
        </p>
        {cards.map((card) => {
          const { name, effect, reward, seconds, rate } = decrees[card];
          return (
            <section key={card}>
              <strong>{name}</strong>
              <p>{effect}</p>
              <b>
                +{rate / 4} pts/sec · +{reward} after {seconds}s
              </b>
            </section>
          );
        })}
        <p>
          The free length clue rules out Decrees that reveal length. It unlocks letter-position
          clues when their other conditions are met.
        </p>
        <Btn onClick={() => dialog.current?.close()}>Close guide</Btn>
      </dialog>
    </>
  );
}
