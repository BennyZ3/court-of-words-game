/** The last time solved letters were added to an untouched guess box. */
export type Growth = { from: string; to: string; at: number };

/** Keys pressed this soon after new letters appear were aimed at the box as it was before. */
export const reactionTime = 800;

/** Works out what the player meant when the box changed just as they were typing. */
export function settle(
  value: string,
  box: { opening: string; sending: string; growth: Growth | null; now: number },
) {
  // The last guess is still on its way, so further letters begin the next one.
  if (box.sending && value.length > box.sending.length && value.startsWith(box.sending))
    return box.opening + value.slice(box.sending.length);
  const { growth } = box;
  if (
    growth &&
    box.now - growth.at < reactionTime &&
    growth.to.startsWith(growth.from) &&
    value.length > growth.to.length &&
    value.startsWith(growth.to)
  ) {
    // The player typed a letter the court had only just filled in: count it once.
    const typed = value.slice(growth.to.length);
    if (growth.to.slice(growth.from.length).startsWith(typed.toUpperCase()))
      return growth.from + typed;
  }
  return value;
}
