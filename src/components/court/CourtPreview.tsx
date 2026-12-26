import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Crown,
  Sun,
  Moon,
  ChevronDown,
  ChevronRight,
  Send,
  MessageCircle,
  Trophy,
  Users,
  ArrowRight,
  Sparkles,
  Shield,
  WifiOff,
  Check,
  RefreshCw,
  Eye,
  X,
  Settings2,
  Hourglass,
  BookOpen,
  Link2,
  Shuffle,
} from "lucide-react";
import "./game.css";
import { Avatar } from "./Avatar";
import { lazy, Suspense } from "react";
import {
  defaultRounds,
  houses,
  roundChoices,
  selectionSeconds,
  type Assists,
  type Settings,
} from "@/lib/court/engine";
import { defaultLevel, levels, shuffle } from "@/lib/court/words";
import {
  adaptiveHelp,
  bonusHelp,
  difficultyHelp,
  modeHelp,
  suggestionHelp,
  summary,
} from "@/lib/court/hints";
import { readySound } from "@/lib/court/sound";
import { deviceSeat, rememberSeat, tabSeat } from "@/lib/court/seats";
/** Shared courts need a server to referee: development, `build:host` or `build:cloud`. */
const canShare = import.meta.env.DEV || ["host", "cloud"].includes(import.meta.env.MODE);
import { AssistOptions } from "./Assistance";
import { HowToPlay } from "./HowToPlay";
const LocalMatch = lazy(() => import("./LocalMatch"));
const SharedCourt = lazy(() => import("./SharedCourt"));
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  accessories,
  colours,
  expressions,
  players,
  randomLook,
  sampleFeed,
  shapes,
  submitSample,
  views,
  viewNames,
  type Accessory,
  type Player,
  type PreviewView,
  type FeedEntry,
  type SampleRound,
} from "@/lib/court/sample";

const accessoryNames: Record<Accessory, string> = {
  none: "No accessory",
  glasses: "Glasses",
  monocle: "Monocle",
  moustache: "Moustache",
  jester: "Jester hat",
  bowtie: "Bow tie",
  flower: "Flower",
};
const initialRound: SampleRound = {
  secret: "CHAMPION",
  prefix: "CHAMP",
  frozen: false,
  lengthKnown: false,
  pendingPoints: 0,
};
export function Btn({
  children,
  onClick,
  secondary = false,
  disabled = false,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  secondary?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`${secondary ? "button-secondary" : "button-gold"} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
export function Tiles({
  prefix,
  lengthKnown = false,
  finalKnown = false,
  placed = [],
  fresh = [prefix.length - 1],
  secret = "CHAMPION",
}: {
  prefix: string;
  lengthKnown?: boolean;
  finalKnown?: boolean;
  /** Letters shown beyond the opening. */
  placed?: number[];
  /** The latest letters found. */
  fresh?: number[] | undefined;
  secret?: string;
}) {
  const visible = (index: number) =>
    index < prefix.length || placed.includes(index) || (finalKnown && index === secret.length - 1);
  // A letter found further along shows its gap, but not how much of the word follows it.
  const furthest = Math.max(-1, ...placed);
  const open = !lengthKnown && furthest >= prefix.length;
  const shown = Array.from(lengthKnown ? secret : open ? secret.slice(0, furthest + 1) : prefix);
  const spoken = shown.map((letter, index) => (visible(index) ? letter : "blank")).join(", ");
  return (
    <div
      className="tiles"
      role="img"
      aria-label={`Discovered letters: ${spoken}. ${lengthKnown ? `${secret.length} letters` : "Length hidden"}`}
    >
      {shown.map((letter, i) => (
        <span
          key={i}
          className={`letter-tile ${fresh.includes(i) ? "newest" : ""} ${visible(i) ? "" : "unknown"}`}
        >
          <span>{visible(i) ? letter : ""}</span>
          {!visible(i) && <i />}
        </span>
      ))}
      {open && <span className="tiles-more">…</span>}
    </div>
  );
}
function Standings({
  scoreDelta = 0,
  houses = false,
  houseName = "Jade",
}: {
  scoreDelta?: number;
  houses?: boolean;
  houseName?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const order = players
    .map((p) => ({ ...p, points: p.points + (p.id === "you" ? scoreDelta : 0) }))
    .sort((a, b) => b.points - a.points);
  return (
    <aside className={`standings panel ${expanded ? "expanded" : ""}`}>
      <button
        className="standings-mobile"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span>
          <Trophy size={15} />{" "}
          {houses
            ? `House ${houseName} · ${660 + scoreDelta}`
            : `#1 ${order[0]!.name} · ${order[0]!.points}`}
        </span>
        <span>
          Standings <ChevronDown size={14} />
        </span>
        <strong>
          #{order.findIndex((player) => player.id === "you") + 1} You · {205 + scoreDelta}
        </strong>
      </button>
      <div className="standings-heading">
        <Trophy size={17} />
        <h2>{houses ? `House ${houseName}` : "Order of Succession"}</h2>
        <span>{houses ? "3" : "6"} players</span>
      </div>
      <div className="rank-list">
        {(houses ? order.filter((p) => ["you", "ava", "leo"].includes(p.id)) : order).map(
          (p, i) => (
            <div className={`rank-row ${p.id === "you" ? "is-you" : ""}`} key={p.id}>
              <span className="rank-number">{i + 1}</span>
              <Avatar player={p} />
              <strong>{p.name}</strong>
              {p.id === "mia" && (
                <span className="role-tag">
                  <Crown size={10} /> Monarch
                </span>
              )}
              <b>{p.points}</b>
            </div>
          ),
        )}
      </div>
      <div className="standings-foot">
        <Crown size={21} />
        <p>
          A little wit.
          <br />A little friendly rivalry.
        </p>
      </div>
    </aside>
  );
}

export function CourtPreview({
  view,
  onView,
}: {
  view: PreviewView;
  onView: (view: PreviewView) => void;
}) {
  const [light, setLight] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [name, setName] = useState("");
  const [look, setLook] = useState({
    colour: "gold",
    shape: "arch",
    expression: "smile",
    accessory: "none",
  });
  const [notice, setNotice] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const [match, setMatch] = useState<Settings | null>(null);
  const [shared, setShared] = useState<string | null>(null);
  const [inviteCode, setInviteCode] = useState("");
  useEffect(() => {
    if (!canShare) return;
    const code = location.hash.match(/^#court=([A-F0-9]{6})$/)?.[1];
    if (code) {
      if (tabSeat(code)) setShared(code);
      else setInviteCode(code);
    }
  }, []);
  function exitCourt() {
    history.replaceState(history.state, "", location.pathname + location.search);
    setShared(null);
    setInviteCode("");
  }
  useEffect(() => {
    const viewport = window.visualViewport;
    const root = document.documentElement;
    const place = () =>
      root.style.setProperty("--play-top", `${Math.max(0, viewport?.offsetTop ?? 0)}px`);
    const resize = () => {
      // Pinching to zoom also shrinks this, but is not a keyboard.
      if (viewport && viewport.scale > 1.01) return;
      const height = viewport?.height ?? window.innerHeight;
      root.style.setProperty("--play-height", `${height}px`);
      // An iPhone keyboard covers the page without making it shorter, so CSS height queries never
      // notice it. This does, and switches on the compact round.
      root.toggleAttribute("data-short", height <= 600);
      // iPhones scroll the page when the keyboard opens, which would push the letters off-screen.
      if (document.querySelector(".game-stage")) window.scrollTo(0, 0);
      place();
    };
    resize();
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", place);
    return () => {
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", place);
    };
  }, []);
  useEffect(readySound, []);
  useEffect(() => {
    if (view !== "lobby") setMatch(null);
  }, [view]);
  useEffect(() => {
    try {
      setLight(localStorage.getItem("court-theme") === "light");
    } catch {
      /* Device preferences are optional. */
    }
    // Everyone arrives with a random look. Not sooner: the server could not draw the same one.
    setLook(randomLook());
    setHydrated(true);
  }, []);
  const toggleTheme = () => {
    setLight(!light);
    try {
      localStorage.setItem("court-theme", light ? "dark" : "light");
    } catch {
      /* Device preferences are optional. */
    }
  };
  const you: Player = { id: "you", name: name.trim() || "You", ...look, points: 205 };
  const go = (v: PreviewView) => {
    setMatch(null);
    setNotice("");
    onView(v);
  };
  return (
    <div className={`court-app ${light ? "light" : ""}`} data-testid="court-app">
      <div className="court-shell">
        <header className="app-header">
          <button
            className="brand"
            onClick={() => {
              if (shared !== null || inviteCode) exitCourt();
              go("welcome");
            }}
            aria-label="Court of Words home"
          >
            <Crown className="brand-crown" strokeWidth={1.7} />
            <span>
              Court of Words<span className="brand-dot">.</span>
            </span>
          </button>
          <div className="header-right">
            <span className="room-chip">
              <span className="live-dot" />{" "}
              {shared !== null ? "Shared court" : match ? "Local court" : "Practice court"}
            </span>
            <button
              className="icon-button"
              onClick={toggleTheme}
              aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
            >
              {light ? <Moon size={19} /> : <Sun size={19} />}
            </button>
          </div>
        </header>
        <main>
          {(["game", "monarch", "countdown", "houses"] as PreviewView[]).includes(view) ? (
            <Game key={view} view={view} onView={go} you={you} />
          ) : null}
          {shared !== null && (
            <Suspense fallback={<p>Joining court...</p>}>
              <SharedCourt key={shared} code={shared} profile={you} exit={exitCourt} />
            </Suspense>
          )}
          {view === "welcome" && shared === null && (
            <div className={`welcome-wrap ${inviteCode ? "invited" : ""}`}>
              <div className="intro">
                <span className="eyebrow">
                  <Crown size={15} /> A little wordplay. A little royalty.
                </span>
                <h1>
                  May the
                  <br />
                  <em>cleverest reign.</em>
                </h1>
                <p>
                  {summary}
                  <br />
                  For 2–10 players.
                </p>
                <HowToPlay />
                <div className="intro-faces">
                  {players.slice(0, 5).map((p) => (
                    <Avatar key={p.id} player={p} large />
                  ))}
                  <span>
                    2–10 players
                    <br />
                    <b>No accounts. Just good company.</b>
                  </span>
                </div>
                <div className="welcome-tiles">
                  <Tiles prefix="WIT" />
                </div>
              </div>
              <section className="panel welcome-card">
                <span className="eyebrow">
                  {inviteCode ? `Invited to court ${inviteCode}` : "Your seat at the court"}
                </span>
                {inviteCode && (
                  <>
                    <p className="invite-summary">{summary}</p>
                    <HowToPlay />
                  </>
                )}
                <h2>Who shall we call you?</h2>
                <div className="profile-preview">
                  <Avatar player={you} large />
                  <div>
                    <strong>{name || "Your name"}</strong>
                    <span>Future wordsmith. Possible royalty.</span>
                  </div>
                </div>
                <label className="field-label" htmlFor="player-name">
                  Player name
                </label>
                <input
                  id="player-name"
                  value={name}
                  maxLength={24}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your courtly name"
                />
                <div className="look-heading">
                  <span className="field-label">Choose your look</span>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setLook(randomLook())}
                  >
                    <Shuffle size={14} /> Surprise me
                  </button>
                </div>
                <div className="colour-picker">
                  {colours.map((c) => (
                    <button
                      className={`colour-choice face-${c} ${look.colour === c ? "selected" : ""}`}
                      key={c}
                      aria-label={`${c} avatar`}
                      aria-pressed={look.colour === c}
                      onClick={() => setLook({ ...look, colour: c })}
                    >
                      {look.colour === c ? <Check size={18} /> : null}
                    </button>
                  ))}
                </div>
                <div className="shape-picker">
                  {shapes.map((s) => (
                    <button
                      key={s}
                      className={look.shape === s ? "selected" : ""}
                      aria-pressed={look.shape === s}
                      onClick={() => setLook({ ...look, shape: s })}
                      aria-label={`${s} avatar shape`}
                    >
                      <Avatar player={{ ...you, shape: s }} />
                    </button>
                  ))}
                </div>
                <div className="shape-picker">
                  {expressions.map((expression) => (
                    <button
                      key={expression}
                      className={look.expression === expression ? "selected" : ""}
                      aria-pressed={look.expression === expression}
                      onClick={() => setLook({ ...look, expression })}
                      aria-label={`${expression} expression`}
                    >
                      <Avatar player={{ ...you, expression }} />
                    </button>
                  ))}
                </div>
                <div className="shape-picker">
                  {accessories.map((accessory) => (
                    <button
                      key={accessory}
                      className={look.accessory === accessory ? "selected" : ""}
                      aria-pressed={look.accessory === accessory}
                      onClick={() => setLook({ ...look, accessory })}
                      aria-label={accessoryNames[accessory]}
                    >
                      <Avatar player={{ ...you, accessory }} />
                    </button>
                  ))}
                </div>
                {!inviteCode && (
                  <Btn onClick={() => go("lobby")}>
                    <Crown size={18} /> Practice with bots <ArrowRight size={17} />
                  </Btn>
                )}
                {canShare && (
                  <>
                    {!inviteCode && (
                      <Btn secondary disabled={!name.trim()} onClick={() => setShared("")}>
                        Create a Court
                      </Btn>
                    )}
                    <JoinCourt
                      key={inviteCode}
                      initial={inviteCode}
                      named={!!name.trim()}
                      onJoin={setShared}
                    />
                    {!name.trim() && (
                      <p className="fineprint">
                        {inviteCode
                          ? "Enter your name to join."
                          : "Enter your name to create or join a court."}
                      </p>
                    )}
                  </>
                )}
                <p className="fineprint">
                  <Users size={14} /> In the same room or worlds apart.
                </p>
              </section>
            </div>
          )}
          {view === "lobby" &&
            (match ? (
              <Suspense fallback={<p role="status">Preparing the dictionary...</p>}>
                <LocalMatch settings={match} you={you} leave={() => setMatch(null)} />
              </Suspense>
            ) : (
              <Lobby
                you={you}
                onStart={(settings) => {
                  setNotice("");
                  setMatch(settings);
                  window.scrollTo(0, 0);
                }}
              />
            ))}
          {view === "selection" && <Selection onView={go} />}
          {view === "reveal" && <Reveal onView={go} />}
          {view === "coronation" && <Coronation onView={go} />}
          {(["joining", "reconnecting", "disconnected", "expired"] as PreviewView[]).includes(
            view,
          ) && <Recovery view={view} onView={go} />}
        </main>
        {notice && (
          <div className="toast" role="status">
            <Check size={16} />
            {notice}
            <button onClick={() => setNotice("")} aria-label="Dismiss notification">
              <X size={15} />
            </button>
          </div>
        )}
        <footer className="app-footer">
          <span>May the cleverest reign.</span>
          <span>Words bring us together.</span>
        </footer>
      </div>
      {import.meta.env.MODE === "preview" && !match && shared === null && !inviteCode && (
        <div className={`preview-dock ${navOpen ? "dock-expanded" : ""}`}>
          <button
            className="preview-toggle"
            onClick={() => setNavOpen(!navOpen)}
            aria-expanded={navOpen}
          >
            <Eye size={15} />
            <span>Visual preview</span>
            <span className="preview-separator" />
            {viewNames[view]}
            <ChevronDown size={14} />
          </button>
          {hydrated && (
            <span data-testid="preview-ready" className="sr-only">
              Preview ready
            </span>
          )}
          {navOpen && (
            <div className="preview-menu">
              <div>
                <strong>Explore the court</strong>
                <p>Sample data only · not a live multiplayer room</p>
              </div>
              <Select value={view} onValueChange={(v) => go(v as PreviewView)}>
                <SelectTrigger aria-label="Preview screen">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {views.map((v) => (
                    <SelectItem value={v} key={v}>
                      {viewNames[v]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="preview-shortcuts">
                {[
                  "game",
                  "welcome",
                  "lobby",
                  "selection",
                  "monarch",
                  "countdown",
                  "reveal",
                  "coronation",
                  "houses",
                ].map((v) => (
                  <button
                    key={v}
                    className={view === v ? "active" : ""}
                    onClick={() => go(v as PreviewView)}
                  >
                    {viewNames[v as PreviewView]}
                  </button>
                ))}
              </div>
              <p>Browser timers and players are simulated. No live services connected.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
function JoinCourt({
  onJoin,
  initial,
  named,
}: {
  onJoin: (code: string) => void;
  initial: string;
  named: boolean;
}) {
  const [open, setOpen] = useState(!!initial);
  const [entry, setCode] = useState(initial);
  const code = entry.trim().toUpperCase();
  const seat = code.length === 6 ? deviceSeat(code) : null;
  return (
    <>
      {!initial && (
        <Btn secondary onClick={() => setOpen(!open)}>
          <Link2 size={18} /> Join a Court
        </Btn>
      )}
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onJoin(code);
          }}
          className="join-form"
        >
          <label htmlFor="join-code">Court code</label>
          <div>
            <input
              id="join-code"
              placeholder="A1B2C3"
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              value={entry}
              onChange={(e) => setCode(e.target.value)}
            />
            <button className="button-gold" disabled={!named || code.length !== 6}>
              Join
            </button>
          </div>
          {seat && (
            <Btn
              onClick={() => {
                rememberSeat(code, seat);
                onJoin(code);
              }}
            >
              Return as {seat.name}
            </Btn>
          )}
        </form>
      )}
    </>
  );
}
function Lobby({ you, onStart }: { you: Player; onStart: (settings: Settings) => void }) {
  const [ready, setReady] = useState(true);
  const [mode, setMode] = useState("Seize the Crown");
  const opponents = players.filter((player) => player.id !== "you");
  const [teammates, setTeammates] = useState(() =>
    opponents.slice(0, 2).map((player) => player.id),
  );
  const [rotations, setRotations] = useState(String(defaultRounds("Royal Rotation")));
  const [rounds, setRounds] = useState(String(defaultRounds("")));
  const rotation = mode === "Royal Rotation";
  const crowned = mode === "Seize the Crown" || rotation;
  const count = rotation ? rotations : rounds;
  const [house, setHouse] = useState("Jade");
  const [level, setLevel] = useState(String(defaultLevel));
  const [bypass, setBypass] = useState(false);
  const [adaptive, setAdaptive] = useState(false);
  const [assists, setAssists] = useState<Assists>({});
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">Gather your good company</span>
        <h1>The Royal Court</h1>
        <p>Practise with five simulated players.</p>
        <HowToPlay />
      </div>
      <div className="lobby-grid">
        <section className="panel">
          <div className="panel-title">
            <Users size={19} />
            <h2>Your court</h2>
            <span>6 / 10 players</span>
          </div>
          <div className="lobby-players">
            {players.map((p) => (
              <div className={`lobby-player ${p.id === "you" ? "is-you" : ""}`} key={p.id}>
                <Avatar player={p.id === "you" ? you : p} large />
                <div>
                  <strong>
                    {p.id === "you" ? you.name : p.name}
                    {p.id === "you" && <span className="role-tag">Host</span>}
                  </strong>
                  <span>
                    <i className="live-dot" />
                    Connected
                  </span>
                </div>
                <span className="ready-label">
                  {p.id !== "you" || ready ? (
                    <>
                      <Check size={14} /> Ready
                    </>
                  ) : (
                    "Not ready"
                  )}
                </span>
              </div>
            ))}
          </div>
          <div className="panel-bottom">
            <Btn secondary onClick={() => setReady(!ready)}>
              {ready ? <Check size={16} /> : <Users size={16} />}{" "}
              {ready ? "You’re ready" : "Mark as ready"}
            </Btn>
            <p>New arrivals join at the next round.</p>
          </div>
        </section>
        <div className="lobby-side">
          <section className="panel settings-panel">
            <div className="panel-title">
              <Settings2 size={17} />
              <h2>Rules of the court</h2>
            </div>
            <label className="field-label">Game mode</label>
            <Select value={mode} onValueChange={setMode}>
              <SelectTrigger aria-label="Game mode">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Royal Rotation", "Seize the Crown", "The Royal Oracle", "Rival Houses"].map(
                  (m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
            <p className="settings-description">{modeHelp[mode as keyof typeof modeHelp]}</p>
            {mode === "Rival Houses" && (
              <>
                <span className="field-label">Your house</span>
                <div className="house-selector">
                  {houses.map((item) => (
                    <button
                      key={item}
                      className={house === item ? "active" : ""}
                      aria-pressed={house === item}
                      onClick={() => setHouse(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <fieldset className="team-picker">
                  <legend>Choose two teammates · {teammates.length}/2</legend>
                  {opponents.map((player) => {
                    const selected = teammates.includes(player.id);
                    return (
                      <button
                        type="button"
                        key={player.id}
                        aria-pressed={selected}
                        onClick={() =>
                          setTeammates(
                            selected
                              ? teammates.filter((id) => id !== player.id)
                              : [...teammates, player.id],
                          )
                        }
                        disabled={!selected && teammates.length === 2}
                      >
                        <Avatar player={player} />
                        {player.name}
                        {selected && <Check size={15} />}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() =>
                      setTeammates(
                        shuffle(opponents)
                          .slice(0, 2)
                          .map((player) => player.id),
                      )
                    }
                  >
                    <Shuffle size={16} />
                    Shuffle
                  </button>
                </fieldset>
                <p className="settings-description">
                  House {house === "Ruby" ? "Jade" : "Ruby"}:{" "}
                  {opponents
                    .filter((player) => !teammates.includes(player.id))
                    .map((player) => player.name)
                    .join(", ")}
                </p>
              </>
            )}
            <label className="field-label">
              {crowned ? "Suggested words" : adaptive ? "Starting difficulty" : "Word difficulty"}
            </label>
            <Select value={level} onValueChange={setLevel}>
              <SelectTrigger aria-label={crowned ? "Suggested words" : "Word difficulty"}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {levels.map((name, index) => (
                  <SelectItem key={name} value={String(index)}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="settings-description">
              {crowned && suggestionHelp} {difficultyHelp} {!crowned && bonusHelp}
            </p>
            {!crowned && (
              <>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={adaptive}
                    onChange={(event) => setAdaptive(event.target.checked)}
                  />{" "}
                  Adaptive difficulty
                </label>
                <p className="settings-description">{adaptiveHelp}</p>
              </>
            )}
            <label className="field-label">
              {mode === "Royal Rotation" ? "Rotations" : "Rounds"}
            </label>
            <Select value={count} onValueChange={rotation ? setRotations : setRounds}>
              <SelectTrigger aria-label={mode === "Royal Rotation" ? "Rotations" : "Rounds"}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roundChoices(mode).map((r) => (
                  <SelectItem key={r} value={String(r)}>
                    {`${r} ${rotation ? "rotation" : "round"}${r === 1 ? "" : "s"}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <label className="check-label">
              <input
                type="checkbox"
                checked={bypass}
                onChange={(e) => setBypass(e.target.checked)}
              />{" "}
              Allow secret words outside the dictionary
            </label>
            <AssistOptions
              chosen={assists}
              onChange={(change) => setAssists((now) => ({ ...now, ...change }))}
            />
            <Btn
              disabled={!ready || (mode === "Rival Houses" && teammates.length !== 2)}
              onClick={() =>
                onStart({
                  mode,
                  rounds: Number(count),
                  house,
                  teammates,
                  level: Number(level),
                  bypass,
                  adaptive: adaptive && !crowned,
                  assists,
                })
              }
            >
              <Crown size={17} />{" "}
              {mode === "Royal Rotation" ? "Let the rotation begin" : "Play locally"}
              <ArrowRight size={16} />
            </Btn>
            <p className="fineprint">Local practice with five simulated players.</p>
          </section>
        </div>
      </div>
    </>
  );
}
function Selection({ onView }: { onView: (v: PreviewView) => void }) {
  const [reroll, setReroll] = useState(false);
  const [chosen, setChosen] = useState("CANDLE");
  const [custom, setCustom] = useState("");
  const [prediction, setPrediction] = useState("none");
  return (
    <div className="selection-wrap">
      <div className="page-heading">
        <span className="eyebrow">
          <Crown size={15} /> A crown comes with a little responsibility
        </span>
        <h1>Your word. Their challenge.</h1>
        <p>Choose a secret the court will have to uncover.</p>
      </div>
      <section className="panel selection-panel">
        <div className="selection-top">
          <span>
            <Eye size={16} /> Only you can see this
          </span>
          <span className="clock">
            <Hourglass size={15} /> 0:{selectionSeconds}
          </span>
        </div>
        <div className="word-options">
          {(reroll ? ["CHAMPION", "GARDEN", "VELVET"] : ["CANDLE", "MEADOW", "PUZZLE"]).map((w) => (
            <button
              key={w}
              className={chosen === w ? "chosen" : ""}
              onClick={() => {
                setChosen(w);
                setCustom("");
              }}
            >
              <span className="word-card-icon">
                <BookOpen size={22} />
              </span>
              <strong>{w}</strong>
              <small>{w.length} letters · familiar</small>
              <span className="word-selected">
                {chosen === w ? <Check size={18} /> : <ChevronRight size={18} />}
              </span>
            </button>
          ))}
        </div>
        <button className="text-button" onClick={() => setReroll(!reroll)}>
          <RefreshCw size={14} /> A different hand of words
        </button>
        <div className="selection-divider">
          <span>or bring your own word</span>
        </div>
        <label className="field-label" htmlFor="custom-word">
          Your secret word
        </label>
        <input
          id="custom-word"
          placeholder="Something only you know (for now)"
          value={custom}
          onChange={(e) => {
            setCustom(e.target.value);
            setChosen(e.target.value.toUpperCase());
          }}
        />
        {custom && (
          <p className="private-note">
            {custom.toLowerCase() === "champian"
              ? "Spelling suggestion: CHAMPION"
              : "Sample spelling feedback only — live dictionary not connected."}
          </p>
        )}
        <div className="prediction-box">
          <Sparkles size={20} />
          <div>
            <h3>A little foresight?</h3>
            <p>Privately predict who will solve first. +15 if you’re right.</p>
            <Select value={prediction} onValueChange={setPrediction}>
              <SelectTrigger aria-label="Private first-solver prediction">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No prediction</SelectItem>
                {players
                  .filter((p) => p.id !== "you")
                  .map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="selection-actions">
          <Btn secondary onClick={() => onView("lobby")}>
            Abdicate
          </Btn>
          <Btn disabled={chosen.length < 2} onClick={() => onView("monarch")}>
            <Crown size={16} /> Lock the word <ArrowRight size={16} />
          </Btn>
        </div>
        <p className="fineprint">Preview selection. Gameplay uses a replaceable CHAMPION sample.</p>
      </section>
    </div>
  );
}

function Game({
  view,
  onView,
  you,
}: {
  view: PreviewView;
  onView: (v: PreviewView) => void;
  you: Player;
}) {
  const house = view === "houses",
    monarch = view === "monarch",
    forcedCountdown = view === "countdown";
  const [round, setRound] = useState<SampleRound>({ ...initialRound, frozen: forcedCountdown });
  const [feed, setFeed] = useState<FeedEntry[]>(sampleFeed);
  const [guess, setGuess] = useState("CHAMP");
  const [chat, setChat] = useState("");
  const [isChat, setIsChat] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(false);
  const [seconds, setSeconds] = useState(forcedCountdown ? 10 : 52);
  const [running, setRunning] = useState(false);
  const [finalKnown, setFinalKnown] = useState(false);
  const [tools, setTools] = useState(false);
  const [selectedHouse, setSelectedHouse] = useState("Jade");
  const [muted, setMuted] = useState(false);
  const [prediction, setPrediction] = useState("Ava");
  const endRef = useRef<HTMLDivElement>(null);
  const frozen = round.frozen;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (!running || frozen) return;
    if (seconds <= 45) setRound((r) => ({ ...r, lengthKnown: true }));
    if (seconds <= 10) setFinalKnown(true);
  }, [seconds, running, frozen]);
  useEffect(() => {
    if (running && seconds === 0) {
      setRunning(false);
      onView("reveal");
    }
  }, [seconds, running, onView]);
  const add = (entry: Omit<FeedEntry, "id">) =>
    setFeed((f) => [...f, { ...entry, id: (f.at(-1)?.id ?? 0) + 1 }]);
  const submit = () => {
    if (isChat || monarch) {
      if (!chat.trim()) return;
      if (chat.toUpperCase().includes(round.secret)) {
        setFeedback("Keep the secret safe — answer spoilers aren’t allowed.");
        return;
      }
      add({ player: "you", text: chat, kind: "chat" });
      setChat("");
      setFeedback("");
      return;
    }
    if (monarch) {
      setFeedback("The Monarch may chat, but cannot guess.");
      return;
    }
    if (solved) {
      setFeedback("You’ve solved it. Chat while the court catches up.");
      return;
    }
    const result = submitSample(round, guess);
    if (result.error) {
      setFeedback(result.error);
      return;
    }
    if (frozen || result.solved) {
      setFeedback(
        result.solved
          ? "Correct! Your solve is private until the reveal."
          : "Your guess is private during the final countdown.",
      );
      if (result.solved) setSolved(true);
      if (!frozen) {
        setRound(result.round);
        add({
          player: "you",
          text: "You solved the word! The court has 10 seconds to catch up.",
          kind: "system",
        });
        setSeconds(Math.min(seconds, 10));
      }
      return;
    }
    setRound(result.round);
    setScore((s) => s + result.points);
    add({ player: "you", text: guess.toUpperCase(), kind: "guess", points: result.points });
    setGuess(result.round.prefix);
    setFeedback(
      result.points
        ? `+${result.points} for your discovery.`
        : "A shared guess, perhaps? No new letters this time.",
    );
  };
  const sampleSolve = () => {
    setRound((r) => ({ ...r, frozen: true }));
    setSeconds(Math.min(seconds, 10));
    add({
      player: "ava",
      text: "Ava solved the word! 10 seconds for the rest of the court.",
      kind: "system",
    });
    setFeedback("Scores and letters are frozen until the reveal.");
  };
  const gameMode = house ? "Rival Houses" : "Royal Rotation";
  return (
    <>
      <div className="game-context">
        <span className={`mode-badge ${house ? "house-badge" : ""}`}>
          {house ? <Shield size={15} /> : <Crown size={15} />} {gameMode}
        </span>
        <span className="context-copy">
          {house
            ? "Two houses. One word. A little healthy rivalry."
            : "A word to uncover. A crown to earn."}
        </span>
        <span className="players-context">
          <Users size={14} /> 6 at court
        </span>
      </div>
      {house && (
        <div className="house-selector">
          <span>Your house</span>
          {["Jade", "Ruby", "Sapphire", "Amethyst", "Amber"].map((h) => (
            <button
              key={h}
              className={selectedHouse === h ? "active" : ""}
              onClick={() => setSelectedHouse(h)}
            >
              <Shield size={14} />
              {h}
            </button>
          ))}
        </div>
      )}
      <section className={`game-stage ${frozen ? "stage-countdown" : ""}`}>
        <div className="stage-top">
          <span>
            Round <b>3</b>
            <span className="dim"> / 6</span>
          </span>
          <span className="monarch-label">
            <Crown size={16} />
            {house ? "Royal Oracle" : monarch ? "You · Monarch" : "Mia · Monarch"}
          </span>
          <span className={`clock ${frozen ? "urgent" : ""}`}>
            <Hourglass size={14} />
            {`0:${seconds.toString().padStart(2, "0")}`}
          </span>
        </div>
        <div className="stage-middle">
          <span className="stage-eyebrow">
            {frozen
              ? "Someone found it. Your turn to catch up."
              : monarch
                ? "Their guesses. Your secret."
                : house
                  ? `House ${selectedHouse}, let your wit shine.`
                  : "Every letter brings you closer."}
          </span>
          <Tiles
            prefix={round.prefix}
            lengthKnown={round.lengthKnown}
            finalKnown={finalKnown}
            secret={round.secret}
          />
          <span className="stage-bottom-copy">
            {frozen ? (
              <>
                <Hourglass size={13} /> Final countdown · letters & scores frozen
              </>
            ) : round.lengthKnown ? (
              `${round.secret.length} letters · ${round.prefix.length} discovered`
            ) : (
              "The length? That’s part of the mystery."
            )}
          </span>
        </div>
        <div className="clue-bar">
          {house ? (
            <>
              <span>
                <Shield size={14} /> {selectedHouse} · {round.prefix.length} letters
              </span>
              <span>
                {selectedHouse === "Ruby" ? "Jade" : "Ruby"} · 3 letters <Shield size={14} />
              </span>
            </>
          ) : (
            <>
              <span>
                <Sparkles size={14} />
                {frozen
                  ? "The answer stays secret until the reveal."
                  : round.lengthKnown
                    ? "The court now knows: 8 letters"
                    : "No hints yet. Just your cleverness."}
              </span>
              <span className="clue-extra">
                {frozen ? "Hold your crown steady." : "Length revealed halfway through"}
              </span>
            </>
          )}
        </div>
      </section>
      {monarch && (
        <div className="monarch-console panel">
          <div>
            <Eye size={16} />
            <span>
              Your secret<strong>CHAMPION</strong>
            </span>
          </div>
          <div>
            <Crown size={17} />
            <span>
              Survival earnings<strong>{frozen ? "Frozen" : "38 points · +1/sec"}</strong>
            </span>
          </div>
          <div>
            <Sparkles size={16} />
            <span>
              Private prediction<strong>{prediction} solves first</strong>
            </span>
          </div>
          <Btn
            secondary
            disabled={frozen || round.lengthKnown}
            onClick={() => {
              setRound((r) => ({ ...r, lengthKnown: true }));
              add({
                player: "mia",
                text: "The Monarch revealed the word length: 8 letters.",
                kind: "system",
              });
            }}
          >
            Reveal length
          </Btn>
        </div>
      )}
      <div className="game-columns">
        <Standings scoreDelta={score} houses={house} houseName={selectedHouse} />
        <section className="feed-panel panel">
          <div className="feed-heading">
            <h2>
              <span className="live-dot" />
              {house ? `${selectedHouse} guesses & chat` : "Guesses & chat"}
            </h2>
            <span>{feed.filter((f) => f.kind === "guess").length} guesses</span>
            <button
              className="icon-button"
              aria-label="Feed settings"
              onClick={() => setTools(!tools)}
            >
              <Settings2 size={15} />
            </button>
          </div>
          {tools && (
            <div className="feed-tools">
              <button onClick={() => setMuted(!muted)}>{muted ? "Unmute Leo" : "Mute Leo"}</button>
              <button
                onClick={() =>
                  setFeedback("Report noted in this sample preview. No report was sent.")
                }
              >
                Report a message
              </button>
            </div>
          )}
          {house && (
            <div className="private-feed-label">
              <Shield size={13} /> Only your house can see this feed.
            </div>
          )}
          <div className="feed-messages" aria-label="Court messages">
            {feed
              .filter((f) => !(muted && f.player === "leo" && f.kind === "chat"))
              .map((entry) => {
                const p =
                  entry.player === "you"
                    ? you
                    : (players.find((p) => p.id === entry.player) ?? you);
                const match = entry.kind === "guess" ? commonPrefix(entry.text, round.secret) : 0;
                return entry.kind === "system" ? (
                  <div className="system-message" key={entry.id}>
                    <Sparkles size={13} />
                    <span>{entry.text}</span>
                  </div>
                ) : (
                  <div
                    className={`feed-row ${entry.player === "you" ? "is-you" : ""}`}
                    key={entry.id}
                  >
                    <Avatar player={p} />
                    <strong className="feed-name">{p.name}</strong>
                    <span className={entry.kind === "guess" ? "guess-word" : "chat-text"}>
                      {entry.kind === "guess" ? (
                        <>
                          <b>{entry.text.slice(0, match)}</b>
                          {entry.text.slice(match)}
                        </>
                      ) : (
                        entry.text
                      )}
                    </span>
                    {entry.points !== undefined && entry.points > 0 && (
                      <span className="points">+{entry.points}</span>
                    )}
                  </div>
                );
              })}
            <div ref={endRef} />
          </div>
          <div className="composer-area">
            {feedback && (
              <p className="composer-feedback" role="status">
                <Eye size={13} />
                {feedback}
              </p>
            )}
            {monarch && (
              <p className="composer-feedback">
                <Crown size={13} /> The Monarch can chat, not guess.
              </p>
            )}
            <form
              className="composer"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <button
                type="button"
                className={`chat-toggle ${isChat ? "selected" : ""}`}
                onClick={() => {
                  setIsChat(!isChat);
                  setFeedback("");
                }}
                aria-label={isChat ? "Switch to guessing" : "Switch to chat"}
                disabled={monarch}
              >
                <MessageCircle size={23} />
              </button>
              <div className="composer-input">
                <label htmlFor="court-composer">{monarch || isChat ? "CHAT" : "YOUR GUESS"}</label>
                <input
                  id="court-composer"
                  aria-label={monarch || isChat ? "Chat message" : "Your guess"}
                  autoComplete="off"
                  value={monarch || isChat ? chat : guess}
                  onChange={(e) =>
                    monarch || isChat
                      ? setChat(e.target.value)
                      : setGuess(e.target.value.toUpperCase())
                  }
                  placeholder={monarch || isChat ? "A little friendly banter…" : round.prefix}
                  disabled={solved && !isChat && !monarch}
                />
              </div>
              <button type="submit" className="send-button" aria-label="Send message">
                <Send size={21} />
              </button>
            </form>
            <div className="composer-help">
              <span>
                {monarch || isChat
                  ? "Keep it kind. Keep the answer secret."
                  : frozen
                    ? "Your guesses stay private until the reveal."
                    : "Start with the discovered letters."}
              </span>
              <span>↵ to send</span>
            </div>
          </div>
        </section>
      </div>
      <details className="simulation-controls">
        <summary>
          <Eye size={13} /> Preview interactions <ChevronDown size={13} />
        </summary>
        <div>
          <span>Local simulation, not server-authoritative play.</span>
          <button disabled={frozen} onClick={() => setRound((r) => ({ ...r, lengthKnown: true }))}>
            Show automatic length clue
          </button>
          <button
            disabled={frozen}
            onClick={() => {
              setFinalKnown(true);
              setSeconds(10);
              setRound((r) => ({ ...r, lengthKnown: true }));
            }}
          >
            Show final-letter clue
          </button>
          <button disabled={frozen} onClick={sampleSolve}>
            Simulate first solve
          </button>
          <button
            onClick={() => {
              setRunning(!running);
            }}
          >
            {running ? "Stop sample clock" : "Run sample clock"}
          </button>
          <button onClick={() => onView("reveal")}>Inspect round reveal</button>
          {monarch && (
            <button onClick={() => setPrediction(prediction === "Ava" ? "Leo" : "Ava")}>
              Change sample prediction
            </button>
          )}
        </div>
      </details>
    </>
  );
}
function commonPrefix(a: string, b: string) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
}
function Reveal({ onView }: { onView: (v: PreviewView) => void }) {
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">
          <Sparkles size={15} /> The secret is out
        </span>
        <h1>A word well played.</h1>
        <p>Different guesses. A few wonderfully shared ideas.</p>
      </div>
      <section className="reveal-stage">
        <span className="eyebrow">THE WORD WAS</span>
        <Tiles prefix="CHAMPION" secret="CHAMPION" />
        <p>
          <b>champion</b> <em>noun</em> · A person who wins a competition, or supports a cause.
        </p>
        <small>Sample definition for the visual preview.</small>
      </section>
      <div className="results-grid">
        <section className="panel">
          <div className="panel-title">
            <Trophy size={19} />
            <h2>The cleverest this round</h2>
          </div>
          <div className="solver-highlight">
            <Avatar player={players[1]!} large />
            <div>
              <span>FIRST SOLVER</span>
              <h2>Ava</h2>
              <p>38 seconds · a rather royal finish.</p>
            </div>
            <strong>+120</strong>
          </div>
          <div className="score-table">
            <div className="score-table-label">
              <span>Player</span>
              <span>Letters</span>
              <span>Solve</span>
              <span>Total</span>
            </div>
            {[
              { p: players[1]!, d: 20, s: 100 },
              { p: players[0]!, d: 10, s: 80 },
              { p: players[2]!, d: 10, s: 60 },
            ].map((r) => (
              <div key={r.p.id}>
                <strong>{r.p.name}</strong>
                <span>+{r.d}</span>
                <span>+{r.s}</span>
                <b>+{r.d + r.s}</b>
              </div>
            ))}
          </div>
          <div className="monarch-result">
            <Crown size={20} />
            <span>
              Mia’s reign<strong>38 survival + 15 Prophecy = 53 points</strong>
            </span>
            <span className="points">Ava predicted ✓</span>
          </div>
        </section>
        <section className="panel shared-panel">
          <span className="honour-icon">
            <Users size={26} />
          </span>
          <span className="eyebrow">Great minds, shared guesses</span>
          <h2>You & Jay</h2>
          <p>
            You both guessed <strong>CHAMBER</strong>.<br />A small moment of shared wordplay.
          </p>
          <div className="shared-avatars">
            <Avatar player={players[2]!} large />
            <span>↔</span>
            <Avatar player={players[4]!} large />
          </div>
          <small>Shared guesses, not proven independent thought.</small>
        </section>
      </div>
      <div className="page-actions">
        <Btn secondary onClick={() => onView("coronation")}>
          Inspect Coronation <Trophy size={16} />
        </Btn>
        <Btn onClick={() => onView("selection")}>
          Next crown: Leo <Crown size={16} />
          <ArrowRight size={16} />
        </Btn>
      </div>
    </>
  );
}
function Coronation({ onView }: { onView: (v: PreviewView) => void }) {
  return (
    <>
      <div className="page-heading coronation-heading">
        <Crown size={44} className="gold-icon" />
        <span className="eyebrow">A court full of cleverness</span>
        <h1>The Coronation</h1>
        <p>Long live the wordplay. And the friends you’ve made.</p>
      </div>
      <div className="podium">
        <div className="podium-person second">
          <Avatar player={players[1]!} large />
          <h3>Ava</h3>
          <span>290 points</span>
          <div>2</div>
        </div>
        <div className="podium-person first">
          <Crown size={31} />
          <Avatar player={players[0]!} large />
          <h2>Leo</h2>
          <span>325 points</span>
          <div>
            <Trophy size={25} />1
          </div>
        </div>
        <div className="podium-person third">
          <Avatar player={players[2]!} large />
          <h3>You</h3>
          <span>275 points</span>
          <div>3</div>
        </div>
      </div>
      <div className="honours">
        <section className="panel">
          <span className="eyebrow">Royal Honours</span>
          <h2>A little recognition.</h2>
          <div className="honour-row">
            <Sparkles />
            <div>
              <strong>Lightning Reflexes</strong>
              <span>Leo · first solve in 12 seconds</span>
            </div>
          </div>
          <div className="honour-row">
            <Users />
            <div>
              <strong>Great Minds</strong>
              <span>You & Jay · 3 shared guesses</span>
            </div>
          </div>
          <div className="honour-row">
            <Shield />
            <div>
              <strong>Generous Monarch</strong>
              <span>Mia · revealed an early clue</span>
            </div>
          </div>
        </section>
        <section className="panel">
          <span className="eyebrow">Your courtly contribution</span>
          <h2>Not bad, your highness.</h2>
          <div className="stat-grid">
            <div>
              <strong>14</strong>
              <span>Valid guesses</span>
            </div>
            <div>
              <strong>7</strong>
              <span>Letters discovered</span>
            </div>
            <div>
              <strong>3</strong>
              <span>Words solved</span>
            </div>
            <div>
              <strong>4</strong>
              <span>Shared guesses</span>
            </div>
          </div>
          <p className="fineprint">All results are replaceable sample data.</p>
        </section>
      </div>
      <div className="page-actions">
        <Btn secondary onClick={() => onView("lobby")}>
          Return to lobby
        </Btn>
        <Btn onClick={() => onView("selection")}>
          <RefreshCw size={17} /> Another round of wit
        </Btn>
      </div>
    </>
  );
}
function Recovery({ view, onView }: { view: PreviewView; onView: (v: PreviewView) => void }) {
  const expired = view === "expired",
    disconnected = view === "disconnected";
  return (
    <section className="panel recovery-panel">
      <span className="recovery-icon">
        {expired ? (
          <Hourglass size={36} />
        ) : disconnected ? (
          <WifiOff size={36} />
        ) : (
          <RefreshCw size={36} />
        )}
      </span>
      <span className="eyebrow">
        {expired ? "Every good court has its day" : "Your place is still yours"}
      </span>
      <h1>
        {expired
          ? "This court has closed."
          : disconnected
            ? "A little connection hiccup."
            : view === "joining"
              ? "Taking your seat…"
              : "Finding your way back…"}
      </h1>
      <p>
        {expired
          ? "Inactive courts expire after 24 hours. A fresh court is only a crown away."
          : disconnected
            ? "Your seat and scores stay safe for the match. Reconnect when you’re ready."
            : "Your seat, scores and the latest round will be restored together."}
      </p>
      {!expired && (
        <div className="recovery-seat">
          <Avatar player={players[2]!} />
          <span>You · 205 points</span>
          <span className="room-chip">WIT-742</span>
        </div>
      )}
      <Btn onClick={() => onView(expired ? "welcome" : "game")}>
        {expired ? "Create a fresh court" : "Reconnect to the court"}
        <ArrowRight size={16} />
      </Btn>
      <p className="fineprint">Simulated state — no live connection is being restored.</p>
    </section>
  );
}
