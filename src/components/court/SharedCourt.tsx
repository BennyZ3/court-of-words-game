import { useCallback, useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Bot, Copy, Share2 } from "lucide-react";
import type { RoomView } from "@/lib/court/rooms.server";
import type { Player } from "@/lib/court/sample";
import { houses, modes } from "@/lib/court/engine";
import { seenWords } from "@/lib/court/seen";
import { levels } from "@/lib/court/word-list";
import { Avatar } from "./Avatar";
import { Btn } from "./CourtPreview";
import { HowToPlay } from "./HowToPlay";
import { AssistOptions } from "./Assistance";
import { CourtMenu } from "./CourtMenu";
import { SharedRound } from "./SharedRound";
import {
  adaptiveHelp,
  bonusHelp,
  bypassHelp,
  difficultyHelp,
  lobbyStatus,
  modeHelp,
  suggestionHelp,
} from "@/lib/court/hints";
import { GoneError, hangUp, request, type Reply } from "@/lib/court/transport";
import { forgetSeat, rememberSeat, tabSeat } from "@/lib/court/seats";

// Browsers hide navigator.clipboard on plain http:// network addresses, so phones need the fallback.
async function copyText(text: string) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) throw Error("Copy unavailable.");
}
export default function SharedCourt({
  code,
  profile,
  exit,
}: {
  code: string;
  profile: Player;
  exit: () => void;
}) {
  const [view, setView] = useState<RoomView>();
  const [origins, setOrigins] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);
  const initial = useRef<Promise<Reply> | null>(null);
  const session = useRef({ code, token: "" });
  const version = useRef(0);
  const draft = useRef("");
  const onDraft = useCallback((text: string) => {
    draft.current = text;
  }, []);
  const [muted, setMuted] = useState<string[]>([]);
  const onMute = (id: string) =>
    setMuted((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));
  useEffect(() => {
    let disposed = false;
    let timer = 0;
    let latest = 0;
    const token = tabSeat(code);
    async function poll() {
      clearTimeout(timer);
      const id = ++latest;
      const current = version.current;
      try {
        const reply = await request({
          ...session.current,
          action: "sync",
          draft: draft.current.slice(0, 64),
        });
        if (disposed || id !== latest) return;
        if (current === version.current) {
          setView(reply.view);
          setOrigins(reply.origins);
        }
        setOffline(false);
      } catch (reason) {
        if (disposed || id !== latest) return;
        if (reason instanceof GoneError) {
          forgetSeat(session.current.code, session.current.token);
          session.current.token = "";
          setView(undefined);
          setOffline(false);
          setError(reason.message);
          return;
        }
        setOffline(true);
      }
      timer = window.setTimeout(poll, 750);
    }
    // Phones pause timers while locked, so catch up as soon as the page is visible again.
    const wake = () => {
      if (!document.hidden && session.current.token) void poll();
    };
    if (token) {
      // A dropped connection must not cost a returning player their seat.
      session.current = { code, token };
      void poll();
    } else {
      initial.current ??= request({
        name: profile.name,
        colour: profile.colour,
        shape: profile.shape,
        expression: profile.expression,
        accessory: profile.accessory,
        seen: seenWords(),
        code,
        action: code ? "join" : "create",
      });
      initial.current
        .then((reply) => {
          if (disposed) return;
          const roomCode = reply.view.code;
          session.current = { code: roomCode, token: reply.token };
          rememberSeat(roomCode, { token: reply.token, name: profile.name });
          history.replaceState(history.state, "", `/#court=${roomCode}`);
          setView(reply.view);
          setOrigins(reply.origins);
          timer = window.setTimeout(poll, 750);
        })
        .catch((reason) => {
          if (!disposed) setError(reason instanceof Error ? reason.message : "Could not connect.");
        });
    }
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    return () => {
      disposed = true;
      hangUp();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
  }, [code, profile.name, profile.colour, profile.shape, profile.expression, profile.accessory]);
  async function send(action: string, data: object = {}) {
    if (busy) return false;
    setBusy(true);
    version.current++;
    setError("");
    try {
      const reply = await request({
        ...session.current,
        action,
        turn: view?.game?.turn ?? 0,
        ...data,
      });
      if (action === "leave") {
        forgetSeat(session.current.code, session.current.token);
        exit();
      } else setView(reply.view);
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not connect.");
      return false;
    } finally {
      version.current++;
      setBusy(false);
    }
  }
  if (!view)
    return (
      <div className="page-heading">
        <h1>{error || (offline ? "Looking for the court..." : "Joining court...")}</h1>
        {offline && <p>Check your connection. At home, use the same Wi-Fi as the host computer.</p>}
        <Btn onClick={exit}>Back</Btn>
      </div>
    );
  const host = view.me === view.host;
  const me = view.members.find((member) => member.id === view.me)!;
  const game = view.game;
  const teams = view.mode === "Rival Houses";
  const crowned = view.mode === "Seize the Crown" || view.mode === "Royal Rotation";
  const set = (data: object) => void send("settings", data);
  return (
    <>
      {(offline || (error && game?.phase !== "active")) && (
        <p className="composer-feedback" role="status">
          {offline ? "Connection lost. Reconnecting..." : error}
        </p>
      )}
      {!game && (
        <>
          <div className="page-heading">
            <span className="eyebrow">{view.mode} · Shared court</span>
            <h1>The Royal Court</h1>
            <HowToPlay />
          </div>
          <div className="lobby-grid">
            <section className="panel">
              <div className="panel-title">
                <h2>Your court</h2>
                <span>{view.members.length} / 10 players</span>
              </div>
              <div className="lobby-players">
                {view.members.map((member) => (
                  <div
                    key={member.id}
                    className={`lobby-player ${member.id === view.me ? "is-you" : ""}`}
                  >
                    <Avatar player={member} large mood={member.connected ? undefined : "asleep"} />
                    <div>
                      <strong>
                        {member.name}
                        {member.id === view.host ? " · Host" : ""}
                      </strong>
                      <span>
                        {member.bot ? "Bot" : member.connected ? "Connected" : "Offline"}
                        {teams && ` · House ${view.houses[member.house]}`}
                      </span>
                    </div>
                    <span className="ready-label">{member.ready ? "Ready" : "Waiting"}</span>
                    {host && teams && (
                      <button
                        className="text-button"
                        aria-label={`Move ${member.name} to House ${view.houses[1 - member.house]}`}
                        disabled={busy}
                        onClick={() => void send("house", { player: member.id })}
                      >
                        Move
                      </button>
                    )}
                    {host && member.id !== view.me && (
                      <button
                        className="text-button"
                        aria-label={`Remove ${member.name}`}
                        disabled={busy}
                        onClick={() => void send("remove", { player: member.id })}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {host && (
                <button
                  className="text-button add-bot"
                  disabled={busy || view.members.length >= 10}
                  onClick={() => void send("bot")}
                >
                  <Bot size={16} /> Add a bot
                </button>
              )}
              <p className="lobby-status" role="status">
                {lobbyStatus(view)}
              </p>
              <div className="panel-bottom">
                <Btn disabled={busy} onClick={() => void send("ready", { ready: !me.ready })}>
                  {me.ready ? "Not ready" : "Ready up"}
                </Btn>
                <Btn secondary onClick={() => void send("leave")}>
                  Leave
                </Btn>
                <CourtMenu view={view} send={send} busy={busy} muted={muted} onMute={onMute} />
              </div>
            </section>
            <section className="panel settings-panel">
              <h2>Invite your court</h2>
              <strong className="court-code">{view.code}</strong>
              <Invitation code={view.code} origins={origins} />
              <p className="settings-description">
                2–10 players. Everyone must be connected and ready to start.
              </p>
              <fieldset className="shared-settings" disabled={!host || busy}>
                <label>
                  Game mode
                  <select value={view.mode} onChange={(event) => set({ mode: event.target.value })}>
                    {modes.map((mode) => (
                      <option key={mode}>{mode}</option>
                    ))}
                  </select>
                </label>
                <p className="settings-description">{modeHelp[view.mode]}</p>
                <label>
                  {view.mode === "Royal Rotation" ? "Turns each with the crown" : "Rounds"}
                  <select
                    value={view.rounds}
                    onChange={(event) => set({ rounds: Number(event.target.value) })}
                  >
                    {view.roundChoices.map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>
                <label>
                  {crowned
                    ? "Suggested words"
                    : view.adaptive
                      ? "Starting difficulty"
                      : "Word difficulty"}
                  <select
                    value={view.level}
                    onChange={(event) => set({ level: Number(event.target.value) })}
                  >
                    {levels.map((level, index) => (
                      <option key={level} value={index}>
                        {level}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="settings-description">
                  {crowned && suggestionHelp} {difficultyHelp} {!crowned && bonusHelp}
                </p>
                {!crowned && (
                  <>
                    <label className="check-label">
                      <input
                        type="checkbox"
                        checked={!!view.adaptive}
                        onChange={(event) => set({ adaptive: event.target.checked })}
                      />{" "}
                      Adaptive difficulty
                    </label>
                    <p className="settings-description">{adaptiveHelp}</p>
                  </>
                )}
                {teams &&
                  [0, 1].map((index) => (
                    <label key={index}>
                      {index ? "Second house" : "First house"}
                      <select
                        value={view.houses[index]}
                        onChange={(event) =>
                          set({
                            houses: view.houses.map((house, position) =>
                              position === index ? event.target.value : house,
                            ),
                          })
                        }
                      >
                        {houses
                          .filter((house) => house !== view.houses[1 - index])
                          .map((house) => (
                            <option key={house}>{house}</option>
                          ))}
                      </select>
                    </label>
                  ))}
                {teams && host && (
                  <Btn secondary disabled={busy} onClick={() => void send("shuffle")}>
                    Shuffle houses
                  </Btn>
                )}
                <AssistOptions
                  chosen={view.assists ?? {}}
                  onChange={(assists) => set({ assists })}
                />
                {crowned && (
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={view.bypass}
                      onChange={(event) => set({ bypass: event.target.checked })}
                    />{" "}
                    Allow secret words outside the dictionary
                  </label>
                )}
                {crowned && <p className="settings-description">{bypassHelp}</p>}
              </fieldset>
              {host && (
                <>
                  {!view.canStart && <p className="lobby-status">{lobbyStatus(view)}</p>}
                  <Btn disabled={busy || !view.canStart} onClick={() => void send("start")}>
                    Start match
                  </Btn>
                </>
              )}
            </section>
          </div>
        </>
      )}
      {game && (
        <SharedRound
          key={`${game.turn}-${game.phase}-${game.monarch}`}
          game={game}
          view={view}
          send={send}
          busy={busy}
          muted={muted}
          onMute={onMute}
          onDraft={onDraft}
          notice={offline ? "" : error}
        />
      )}
    </>
  );
}

function Invitation({ code, origins }: { code: string; origins: string[] }) {
  const [picked, setPicked] = useState("");
  const [notice, setNotice] = useState("");
  // Opened by network address already: that address works, so share the same one.
  const thisComputer = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const choices = thisComputer ? origins : [location.origin];
  const origin = choices.includes(picked) ? picked : (choices[0] ?? location.origin);
  const link = `${origin}/#court=${code}`;
  const address = origin.replace(/^https?:\/\//, "");
  return (
    <>
      <div className="invite-body">
        {choices.length > 0 && <QRCodeSVG value={link} size={160} marginSize={2} />}
        <div>
          {choices.length > 0 ? (
            <p>
              Scan with a phone{thisComputer && " on the same Wi-Fi"}, or open{" "}
              <strong>{address}</strong> and enter the code.
            </p>
          ) : (
            <p>
              Phones can’t reach this court yet. Stop the server, run{" "}
              <strong>npm run dev:lan</strong>, then create a new court.
            </p>
          )}
          {typeof navigator.share === "function" && choices.length > 0 && (
            <Btn
              onClick={() =>
                void navigator
                  .share({
                    title: "Court of Words",
                    text: `Join my Court of Words. Court code: ${code}`,
                    url: link,
                  })
                  .catch((reason) => {
                    // Closing the share menu is not a failure.
                    if (reason?.name !== "AbortError") setNotice("Sharing failed. Copy the link.");
                  })
              }
            >
              <Share2 size={16} /> Share invitation
            </Btn>
          )}
          <button
            className="text-button"
            onClick={() =>
              void copyText(link)
                .then(() => setNotice("Invite copied."))
                .catch(() => setNotice(link))
            }
          >
            <Copy size={16} /> Copy invitation link
          </button>
          <p role="status">{notice}</p>
        </div>
      </div>
      {choices.length > 1 && (
        <label>
          Network address{" "}
          <select value={origin} onChange={(event) => setPicked(event.target.value)}>
            {choices.map((choice) => (
              <option key={choice}>{choice}</option>
            ))}
          </select>
        </label>
      )}
    </>
  );
}
