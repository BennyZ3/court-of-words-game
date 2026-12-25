import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { letterSound, solvedSound } from "@/lib/court/sound";

/** Plays the round's sounds. `solved` is 1 once anyone has solved the word and 2 once you have. */
export function DiscoverySound({ visible, solved }: { visible: number; solved: number }) {
  const previous = useRef({ visible, solved });
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem("court-muted") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const before = previous.current;
    previous.current = { visible, solved };
    if (muted) return;
    if (solved > before.solved) solvedSound(solved === 2);
    else if (visible > before.visible) letterSound();
  }, [visible, solved, muted]);

  const label = muted ? "Turn on game sounds" : "Mute game sounds";
  return (
    <button
      type="button"
      className="discovery-sound"
      title={label}
      aria-label={label}
      onClick={() => {
        setMuted(!muted);
        try {
          localStorage.setItem("court-muted", String(!muted));
        } catch {
          /* Session only. */
        }
      }}
    >
      {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
    </button>
  );
}
