import { useRef } from "react";
import { Bot, Users } from "lucide-react";
import type { RoomView } from "@/lib/court/rooms.server";
import { Avatar } from "./Avatar";
import { Btn } from "./CourtPreview";

export type Send = (action: string, data?: object) => Promise<boolean>;

/** Who is here, with mute, report, removal and the way out. */
export function CourtMenu({
  view,
  send,
  busy,
  muted,
  onMute,
  compact = false,
}: {
  view: RoomView;
  send: Send;
  busy: boolean;
  muted: string[];
  onMute: (id: string) => void;
  compact?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const hosting = view.me === view.host;
  return (
    <>
      <button
        type="button"
        className={compact ? "discovery-sound" : "text-button"}
        aria-haspopup="dialog"
        aria-label="Players and leaving"
        title="Players and leaving"
        onClick={() => dialog.current?.showModal()}
      >
        <Users size={17} /> {!compact && "Players"}
      </button>
      <dialog className="decree-guide court-menu" ref={dialog} aria-labelledby="menu-heading">
        <h2 id="menu-heading">Your court</h2>
        <p>
          Code <strong>{view.code}</strong>. New arrivals join at the next round.
        </p>
        {view.members.map((member) => (
          <section key={member.id}>
            <Avatar
              player={member}
              mood={member.connected ? undefined : "asleep"}
              crowned={member.id === view.game?.monarch}
            />
            <div>
              <strong>
                {member.name}
                {member.id === view.host && " · Host"}
                {member.id === view.me && " · You"}
              </strong>
              <small>
                {member.bot ? "Bot" : member.connected ? "Connected" : "Offline"}
                {member.silenced && " · Chat muted by the court"}
                {member.reports > 0 && ` · Reported by ${member.reports}`}
              </small>
            </div>
            {member.id !== view.me && (!member.bot || hosting) && (
              <div className="court-menu-actions">
                {!member.bot && (
                  <>
                    <button
                      type="button"
                      aria-pressed={muted.includes(member.id)}
                      aria-label={`${muted.includes(member.id) ? "Unmute" : "Mute"} ${member.name}`}
                      onClick={() => onMute(member.id)}
                    >
                      {muted.includes(member.id) ? "Unmute" : "Mute"}
                    </button>
                    <button
                      type="button"
                      aria-pressed={member.reported}
                      aria-label={`${member.reported ? "Withdraw report of" : "Report"} ${member.name}`}
                      disabled={busy}
                      onClick={() => void send("report", { player: member.id })}
                    >
                      {member.reported ? "Reported" : "Report"}
                    </button>
                  </>
                )}
                {hosting && (
                  <button
                    type="button"
                    aria-label={`Remove ${member.name}`}
                    disabled={busy}
                    onClick={() => void send("remove", { player: member.id })}
                  >
                    Remove
                  </button>
                )}
              </div>
            )}
          </section>
        ))}
        {hosting && view.game && view.members.length < 10 && (
          <button
            type="button"
            className="text-button"
            disabled={busy}
            onClick={() => void send("bot")}
          >
            <Bot size={16} /> Add a bot
          </button>
        )}
        <p>
          Mute hides someone’s chat from you. Reports go to the host, and enough of them mute that
          player for everyone.
        </p>
        <div className="selection-actions">
          <Btn secondary disabled={busy} onClick={() => void send("leave")}>
            Leave court
          </Btn>
          <Btn onClick={() => dialog.current?.close()}>Close</Btn>
        </div>
      </dialog>
    </>
  );
}
