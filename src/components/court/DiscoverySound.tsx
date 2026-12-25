import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export function DiscoverySound({ visible }: { visible: number }) {
  const previous = useRef(visible);
  const audio = useRef<AudioContext | null>(null);
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem("court-muted") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (muted || !window.AudioContext) return;
    const unlock = () => {
      const context = (audio.current ??= new AudioContext());
      if (context.state === "suspended") void context.resume().catch(() => {});
    };
    unlock();
    window.addEventListener("pointerup", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerup", unlock);
      window.removeEventListener("keydown", unlock);
      void audio.current?.close();
      audio.current = null;
    };
  }, [muted]);

  useEffect(() => {
    const discovered = visible > previous.current;
    previous.current = visible;
    const context = audio.current;
    if (!discovered || context?.state !== "running" || document.hidden) return;
    const tone = context.createOscillator();
    const volume = context.createGain();
    const start = context.currentTime;
    tone.frequency.value = 880;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.055, start + 0.008);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
    tone.connect(volume).connect(context.destination);
    tone.start(start);
    tone.stop(start + 0.19);
  }, [visible]);

  const label = muted ? "Enable discovery pings" : "Mute discovery pings";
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
