let context: AudioContext | undefined;

/**
 * Phones only allow sound after a touch, so this readies it on every touch or key press. One
 * shared player lasts the whole visit, so the first tap in the lobby covers every later round.
 */
export function readySound() {
  const unlock = () => {
    if (!window.AudioContext) return;
    context ??= new AudioContext();
    // iPhones also pause it after a call or a trip to another app.
    if (context.state !== "running") void context.resume().catch(() => {});
  };
  const gestures = ["pointerup", "touchend", "keydown"];
  for (const gesture of gestures) window.addEventListener(gesture, unlock);
  return () => {
    for (const gesture of gestures) window.removeEventListener(gesture, unlock);
  };
}
function play(notes: number[], gap: number, length: number, loudness: number) {
  if (context?.state !== "running" || document.hidden) return;
  for (const [index, note] of notes.entries()) {
    const tone = context.createOscillator();
    const volume = context.createGain();
    const start = context.currentTime + index * gap;
    tone.frequency.value = note;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(loudness, start + 0.008);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
    tone.connect(volume).connect(context.destination);
    tone.start(start);
    tone.stop(start + length + 0.01);
  }
}
export const letterSound = () => play([880], 0, 0.18, 0.055);
/** A rising fanfare for your own solve, and a shorter two-note bell for anyone else's. */
export const solvedSound = (yours: boolean) =>
  yours ? play([523, 659, 784, 1047], 0.11, 0.5, 0.14) : play([784, 1047], 0.16, 0.6, 0.14);
