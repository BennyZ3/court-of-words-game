import type { ReactNode } from "react";
import type { Expression, Player } from "@/lib/court/sample";

/** How a face reacts to the game, in place of the expression its player chose. */
export type Mood = "focused" | "delighted" | "asleep";

const ink = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const eye = (x: number, rx = 1.7, ry = 2.6) => (
  <ellipse cx={x} cy={12} rx={rx} ry={ry} fill="currentColor" />
);
const eyes = (
  <>
    {eye(10.5)}
    {eye(19.5)}
  </>
);
const smile = <path {...ink} d="M9.5 18.5a6.2 5 0 0 0 11 0" />;
/** Every face is drawn on the same 30-unit square, so it stays centred at any size. */
const faces: Record<Expression | Mood, ReactNode> = {
  smile: (
    <>
      {eyes}
      {smile}
    </>
  ),
  wink: (
    <>
      {eye(10.5)}
      <path {...ink} d="M17.2 13q2.3-2.8 4.6 0" />
      {smile}
    </>
  ),
  smirk: (
    <>
      {eyes}
      <path {...ink} strokeWidth={1.6} d="M17.3 7.6l4.4-1" />
      <path {...ink} d="M10.5 20.6q6 1 9-2.6" />
    </>
  ),
  surprised: (
    <>
      {eye(10.5, 2, 3)}
      {eye(19.5, 2, 3)}
      <ellipse cx="15" cy="20.8" rx="2.5" ry="3.1" fill="currentColor" />
    </>
  ),
  sleepy: (
    <>
      <path
        d="M7.9 11.8h5.2a2.6 2.6 0 0 1-5.2 0zM16.9 11.8h5.2a2.6 2.6 0 0 1-5.2 0z"
        fill="currentColor"
      />
      <path {...ink} d="M12.3 20.2q2.7 1.4 5.4 0" />
    </>
  ),
  cheeky: (
    <>
      {eyes}
      <path d="M13.4 20.6h5.2v2.6a2.6 2.6 0 0 1-5.2 0z" fill="#e2476b" />
      <path {...ink} d="M9.5 19q5.5 3 11 0" />
    </>
  ),
  focused: (
    <>
      {eye(10.5, 1.7, 2)}
      {eye(19.5, 1.7, 2)}
      <path {...ink} strokeWidth={1.8} d="M8 7.6l4.4 1.6M22 7.6l-4.4 1.6M12 20.4h6" />
    </>
  ),
  delighted: (
    <>
      <path {...ink} d="M8.2 13q2.3-3.8 4.6 0M17.2 13q2.3-3.8 4.6 0" />
      <path d="M8.8 17h12.4a6.2 6.4 0 0 1-12.4 0z" fill="currentColor" />
    </>
  ),
  asleep: (
    <>
      <path {...ink} d="M8.2 12q2.3 2.6 4.6 0M17.2 12q2.3 2.6 4.6 0M13.5 20h3" />
      <path {...ink} strokeWidth={1.6} stroke="var(--court-ink)" d="M26-2h4l-4 4.5h4" />
    </>
  ),
};

export function Avatar({
  player,
  large = false,
  mood,
  crowned = false,
}: {
  player: Player;
  large?: boolean;
  mood?: Mood | undefined;
  /** Worn by the Monarch, and by the winner at the end. */
  crowned?: boolean;
}) {
  return (
    <span
      role="img"
      className={`face face-${player.colour} face-${player.shape} ${large ? "face-large" : ""}`}
      data-mood={mood}
      aria-label={`${player.name}'s avatar${mood ? `, ${mood}` : ""}${crowned ? ", wearing the crown" : ""}`}
    >
      <svg viewBox="0 0 30 30" aria-hidden="true">
        {/* Seats saved by an older version have no expression. */}
        {faces[mood ?? (player.expression as Expression)] ?? faces.smile}
        {crowned && (
          <path
            d="M7.5 4.2L6.2-5.2l5 3.6L15-7.2l3.8 5.6 5-3.6-1.3 9.4z"
            fill="#ffda5b"
            stroke="#0b1412"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </span>
  );
}
