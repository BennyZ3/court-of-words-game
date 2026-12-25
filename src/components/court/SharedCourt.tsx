import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, MessageCircle, Send, Crown } from "lucide-react";
import type { RoomView } from "@/lib/court/rooms.server";
import type { Player } from "@/lib/court/sample";
import { decrees } from "@/lib/court/engine";
import { Avatar, Btn, Tiles } from "./CourtPreview";
import { DiscoverySound } from "./DiscoverySound";
import { forgetSeat, rememberSeat, tabSeat } from "@/lib/court/seats";

type Reply = { view: RoomView; token: string; origins: string[] };
/** The server answered that this court or seat no longer exists. */
class GoneError extends Error {}
async function request(payload: object): Promise<Reply> {
  const response = await fetch("/api/local-court", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  }).catch(() => {
    throw Error("Could not reach the court. Check your Wi-Fi.");
  });
  const data = await response.json();
  if (response.status === 410) throw new GoneError(data.error);
  if (!response.ok) throw Error(data.error || "Court unavailable.");
  return data;
}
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
        const reply = await request({ ...session.current, action: "sync" });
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
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
  }, [code, profile.name, profile.colour, profile.shape]);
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
        {offline && <p>Check that this device is on the same Wi-Fi as the host computer.</p>}
        <Btn onClick={exit}>Back</Btn>
      </div>
    );
  const host = view.me === view.host;
  const me = view.members.find((member) => member.id === view.me)!;
  const game = view.game;
  const name = (id: string) =>
    view.members.find((member) => member.id === id)?.name ?? "Royal Oracle";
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
            <span className="eyebrow">Seize the Crown · Home network</span>
            <h1>The Royal Court</h1>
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
                    <Avatar player={member} large />
                    <div>
                      <strong>
                        {member.name}
                        {member.id === view.host ? " · Host" : ""}
                      </strong>
                      <span>{member.connected ? "Connected" : "Offline"}</span>
                    </div>
                    <span className="ready-label">{member.ready ? "Ready" : "Waiting"}</span>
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
              <div className="panel-bottom">
                <Btn disabled={busy} onClick={() => void send("ready", { ready: !me.ready })}>
                  {me.ready ? "Not ready" : "Ready up"}
                </Btn>
                <Btn secondary onClick={() => void send("leave")}>
                  Leave
                </Btn>
              </div>
            </section>
            <section className="panel settings-panel">
              <h2>Seize the Crown</h2>
              <strong className="court-code">{view.code}</strong>
              <Invitation code={view.code} origins={origins} />
              <p className="settings-description">
                4–10 players. Everyone must be connected and ready to start.
              </p>
              <label>
                Rounds{" "}
                <select
                  disabled={!host || busy}
                  value={view.rounds}
                  onChange={(event) =>
                    void send("settings", { rounds: Number(event.target.value) })
                  }
                >
                  {[2, 4, 6, 8, 10, 12].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
              {host && (
                <Btn disabled={busy || !view.canStart} onClick={() => void send("start")}>
                  Start match
                </Btn>
              )}
            </section>
          </div>
        </>
      )}
      {game && (
        <SharedRound
          key={`${game.turn}-${game.phase}`}
          game={game}
          view={view}
          send={send}
          name={name}
          busy={busy}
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
              Scan with a phone on the same Wi-Fi, or open <strong>{address}</strong> and enter the
              code.
            </p>
          ) : (
            <p>
              Phones can’t reach this court yet. Stop the server, run{" "}
              <strong>npm run dev:lan</strong>, then create a new court.
            </p>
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

function SharedRound({
  game,
  view,
  name,
  send,
  busy,
  notice,
}: {
  game: NonNullable<RoomView["game"]>;
  view: RoomView;
  name: (id: string) => string;
  send: (action: string, data?: object) => Promise<boolean>;
  busy: boolean;
  notice: string;
}) {
  const [text, setText] = useState("");
  const [prediction, setPrediction] = useState("");
  const [chat, setChat] = useState("");
  const [writing, setWriting] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const feed = useRef<HTMLDivElement>(null);
  const last = game.phase === "active" ? game.feed.at(-1) : null;
  useEffect(() => {
    if (feed.current) feed.current.scrollTop = feed.current.scrollHeight;
  }, [last?.text, last?.id]);
  const mine = game.monarch === view.me;
  const heading = `Round ${game.turn}/${view.rounds}`;
  if (game.phase === "selection")
    return (
      <div className="selection-wrap">
        <div className="page-heading">
          <span className="eyebrow">
            {heading} · {game.seconds}s
          </span>
          <h1>{mine ? "Choose your word" : `${name(game.monarch)} is choosing`}</h1>
        </div>
        {mine && (
          <section className="panel selection-panel">
            <div className="word-options">
              {game.options.map((option) => (
                <button
                  key={option}
                  className={option === text ? "chosen" : ""}
                  onClick={() => setText(option)}
                >
                  <strong>{option}</strong>
                </button>
              ))}
            </div>
            <button
              className="text-button"
              onClick={() =>
                void send("reroll").then((ok) => {
                  if (ok) setText("");
                })
              }
            >
              New hand
            </button>
            <input
              aria-label="Secret word"
              placeholder="Your word"
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
            <label className="selection-prophecy">
              Prophecy
              <select value={prediction} onChange={(event) => setPrediction(event.target.value)}>
                <option value="">No prediction</option>
                {view.members
                  .filter((member) => member.id !== view.me)
                  .map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
              </select>
            </label>
            <div className="selection-actions">
              <Btn secondary onClick={() => void send("pass")}>
                Abdicate
              </Btn>
              <Btn
                disabled={busy || !text.trim()}
                onClick={() => void send("lock", { text, prediction })}
              >
                Lock the word
              </Btn>
            </div>
          </section>
        )}
      </div>
    );
  if (game.phase === "reveal") {
    const order = [...view.members].sort((left, right) => right.points - left.points);
    const final = game.turn === view.rounds;
    return (
      <div className="selection-wrap">
        <div className="page-heading">
          <span className="eyebrow">
            {heading} · {final ? "Coronation" : "Reveal"}
          </span>
          <h1>{game.answer}</h1>
          <p>{game.definition}</p>
        </div>
        <section className="panel local-results">
          <p>
            {game.first ? `${name(game.first)} solved first.` : "Time expired."}{" "}
            {game.prophecy && `Prophecy: ${name(game.prophecy)}`}
          </p>
          {final && (
            <h2>
              Victory:{" "}
              {order
                .filter((member) => member.points === order[0]!.points)
                .map((member) => member.name)
                .join(" & ")}
            </h2>
          )}
          {order.map((member) => (
            <div className="rank-row" key={member.id}>
              <Avatar player={member} />
              <strong>{member.name}</strong>
              <b>{member.points} pts</b>
            </div>
          ))}
          {view.me === view.host ? (
            <Btn disabled={busy} onClick={() => void send("next")}>
              {final ? "Return to lobby" : "Next round"}
            </Btn>
          ) : (
            <p>Waiting for the host</p>
          )}
        </section>
      </div>
    );
  }
  const chatting = writing || mine || game.solved;
  // Keep exactly what was typed: changing the case mid-word upsets some phone keyboards.
  const outdated = !!text && !text.toUpperCase().startsWith(game.prefix);
  return (
    <>
      <section className="game-stage">
        <div className="stage-top">
          <span>{heading}</span>
          <span className="monarch-label">
            <Crown size={16} />
            {name(game.monarch)}
          </span>
          <DiscoverySound visible={game.tiles.replaceAll("_", "").length} />
          <span className="clock">{game.seconds}s</span>
        </div>
        <div className="stage-middle">
          <Tiles
            prefix={game.prefix}
            lengthKnown={game.tiles.length > game.prefix.length}
            secret={game.tiles}
            finalKnown={!game.tiles.endsWith("_")}
            revealedIndex={[...game.tiles].findIndex(
              (letter, index) => index >= game.prefix.length && letter !== "_",
            )}
          />
        </div>
        <div className="clue-bar">
          {game.first
            ? "Final guesses · private"
            : game.active
              ? `${decrees[game.active.card].name} · ${game.active.seconds}s`
              : "Seize the Crown"}
          {game.vowels !== null && ` · ${game.vowels} vowels`}
        </div>
      </section>
      {mine && (
        <section className="local-crown panel">
          <strong>{game.secret}</strong>
          <div className="decree-hand">
            {game.cards.map(({ card, enabled }) => (
              <button
                key={card}
                className="decree-card"
                disabled={!enabled || busy}
                onClick={() => void send("decree", { text: card })}
              >
                {decrees[card].name}
                <span>{decrees[card].effect}</span>+{decrees[card].reward}
              </button>
            ))}
          </div>
        </section>
      )}
      <div className="game-columns">
        <aside className={`standings panel ${expanded ? "expanded" : ""}`}>
          <button
            className="standings-mobile"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            Standings · {game.scores[0]!.name} leads
          </button>
          <div className="rank-list">
            {game.scores.map((player) => (
              <div className="rank-row" key={player.id}>
                <Avatar player={player} />
                <strong>{player.name}</strong>
                <b>{player.points}</b>
              </div>
            ))}
          </div>
        </aside>
        <section className="feed-panel panel">
          <div className="feed-heading">
            <h2>Guesses & chat</h2>
          </div>
          <div className="feed-messages" ref={feed} role="log">
            {game.feed.map((entry, index) => (
              <div className={entry.id ? "feed-row" : "system-message"} key={index}>
                {entry.id && <strong className="feed-name">{name(entry.id)}</strong>}
                <span className="chat-text">{entry.text}</span>
                {entry.points > 0 && <span className="points">+{entry.points}</span>}
              </div>
            ))}
          </div>
          <div className="composer-area">
            {notice && (
              <p className="composer-feedback" role="status">
                {notice}
              </p>
            )}
            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                void send(chatting ? "chat" : "guess", {
                  text: chatting ? chat : text || game.prefix,
                }).then((ok) => {
                  if (ok) {
                    if (chatting) setChat((current) => (current === chat ? "" : current));
                    else setText((current) => (current === text ? "" : current));
                  }
                });
              }}
            >
              <button
                type="button"
                className="chat-toggle"
                aria-label="Toggle chat"
                disabled={mine || game.solved}
                onClick={() => setWriting(!writing)}
              >
                <MessageCircle />
              </button>
              <div className="composer-input">
                {!chatting && outdated ? (
                  <button
                    type="button"
                    className="reset-draft"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      setText("");
                      document.getElementById("shared-entry")?.focus();
                    }}
                  >
                    Use {game.prefix}
                  </button>
                ) : (
                  <label htmlFor="shared-entry">
                    {game.solved ? "SOLVED · CHAT" : chatting ? "CHAT" : "YOUR GUESS"}
                  </label>
                )}
                <input
                  id="shared-entry"
                  aria-label={chatting ? "Chat" : "Your guess"}
                  onKeyDown={(event) => {
                    if (!chatting && event.key === "Escape") setText("");
                  }}
                  className={chatting ? "" : "guess-entry"}
                  autoComplete="off"
                  autoCapitalize={chatting ? "sentences" : "characters"}
                  autoCorrect={chatting ? "on" : "off"}
                  spellCheck={chatting}
                  enterKeyHint="send"
                  value={chatting ? chat : text || game.prefix}
                  onChange={(event) =>
                    chatting ? setChat(event.target.value) : setText(event.target.value)
                  }
                />
              </div>
              <button
                className="send-button"
                aria-label="Send"
                onMouseDown={(event) => event.preventDefault()}
              >
                <Send />
              </button>
            </form>
          </div>
        </section>
      </div>
    </>
  );
}
