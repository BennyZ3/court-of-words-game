import { useEffect, useRef, useState } from "react";
import {
  Crown,
  RefreshCw,
  MessageCircle,
  Send,
  ChevronDown,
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
  RotateCcw,
} from "lucide-react";
import entries from "an-array-of-english-words/index.json";
import dictionaryNotice from "an-array-of-english-words/license?raw";
import { players, type Player } from "@/lib/court/sample";
import { advance, deal, definitions, dictionary, draw, shuffle } from "@/lib/court/words";
import {
  createRound,
  guess,
  side,
  standings,
  canPlay,
  playCard,
  decrees,
  maxPointsPerSecond,
  selectionSeconds,
  total,
  type Round,
  type Card,
  type Settings,
} from "@/lib/court/engine";
import { Avatar, Btn, Tiles } from "./CourtPreview";
import { DiscoverySound } from "./DiscoverySound";

const words = dictionary(entries);
const shuffledDeck = () => shuffle(Object.keys(decrees) as Card[]);
const nameOf = (round: Round, id: string) =>
  round.roster.find((player) => player.id === id)?.name ?? "Royal Oracle";
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const rival = (house: string) => (house === "Ruby" ? "Jade" : "Ruby");
function scoreGroups(round: Round, house: string, live = false) {
  const ranked = (live && round.frozenScores) || standings(round);
  const names = round.teams ? [house, rival(house)] : [""];
  return names.map((name, team) => {
    const hidden = live && team === 1;
    const members = (hidden ? round.roster : ranked).filter(
      (player) => side(round, player.id) === team,
    );
    return {
      name,
      members,
      hidden,
      points: hidden ? null : members.reduce((sum, player) => sum + player.points, 0),
    };
  });
}

function HouseHeading({ name, points }: { name: string; points: number | null }) {
  return (
    <h3 className="house-heading" data-house={name}>
      House {name}
      <span>{points === null ? "Hidden until reveal" : `${points} pts`}</span>
    </h3>
  );
}
const letters = (count: number) => `${count} letter${count === 1 ? "" : "s"}`;
type Props = { settings: Settings; you: Player; leave: () => void };

export default function LocalMatch({ settings, you, leave }: Props) {
  const rotation = settings.mode === "Royal Rotation",
    seize = settings.mode === "Seize the Crown",
    teams = settings.mode === "Rival Houses";
  const limit = settings.rotations * (rotation ? players.length : 2);
  const roster = players.map((player) => ({ ...(player.id === "you" ? you : player), points: 0 }));
  const [history, setHistory] = useState<Round[]>([]);
  const [round, setRound] = useState<Round | null>(null);
  const [finished, setFinished] = useState(false);
  const [deck, setDeck] = useState(shuffledDeck);
  const [options, setOptions] = useState(() =>
    draw(settings.mode === "The Royal Oracle" ? settings.level : -1, []),
  );
  const [custom, setCustom] = useState("");
  const [chosen, setChosen] = useState(0);
  const [remaining, setRemaining] = useState(selectionSeconds);
  const [prophecy, setProphecy] = useState("");
  const started = useRef(0);
  const previous = history.at(-1);
  const order = [
    "you",
    ...players.filter((player) => player.id !== "you").map((player) => player.id),
  ];
  let monarch = rotation
    ? order[history.length % order.length]!
    : seize
      ? previous?.first || previous?.monarch || "you"
      : "";
  if (seize && history.length >= 3 && history.slice(-3).every((item) => item.monarch === monarch))
    monarch = order[(order.indexOf(monarch) + 1) % order.length]!;
  const used = history.map((item) => item.secret);
  const secret = custom.trim().toUpperCase() || options[chosen]!;
  const { cards } = deal(deck, secret);
  const suggestion = words.suggest(secret);
  const allowed =
    /^[A-Z]{2,}$/.test(secret) &&
    !used.includes(secret) &&
    (settings.bypass || words.valid(secret));
  function begin(answer: string, host: string) {
    const hand = deal(deck, answer);
    const prediction =
      host === "you" ? prophecy : host ? shuffle(order.filter((id) => id !== host))[0]! : "";
    started.current = performance.now();
    setRound(
      createRound(
        answer,
        host,
        previous ? standings(previous) : roster,
        teams ? settings.teammates : false,
        prediction,
        hand.cards,
        hand.clues,
      ),
    );
    window.scrollTo(0, 0);
  }
  const selecting = !round && !finished;
  useEffect(() => {
    if (selecting && (monarch !== "you" || remaining === 0))
      begin(monarch === "you" ? shuffle(options)[0]! : options[0]!, monarch);
  });
  useEffect(() => {
    if (!selecting || monarch !== "you") return;
    const end = performance.now() + selectionSeconds * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - performance.now()) / 1000));
      setRemaining(left);
      if (!left) clearInterval(timer);
    }, 200);
    return () => clearInterval(timer);
  }, [selecting, monarch]);
  function next() {
    if (!round) return;
    setHistory([...history, round]);
    setRound(null);
    setCustom("");
    setChosen(0);
    setDeck(shuffledDeck());
    setRemaining(selectionSeconds);
    setProphecy("");
    setOptions(
      draw(settings.mode === "The Royal Oracle" ? settings.level : -1, [...used, round.secret]),
    );
    setFinished(history.length + 1 >= limit);
    window.scrollTo(0, 0);
  }
  if (finished)
    return (
      <Results
        rounds={history}
        house={settings.house}
        leave={leave}
        replay={() => {
          setHistory([]);
          setFinished(false);
          window.scrollTo(0, 0);
        }}
      />
    );
  if (!round)
    return monarch !== "you" ? null : (
      <div className="selection-wrap">
        <div className="page-heading">
          <span className="eyebrow">
            Royal selection · {history.length + 1} / {limit}
          </span>
          <h1>Your word. Their challenge.</h1>
        </div>
        <section className="panel selection-panel">
          <div className="selection-top">
            <span>Secret word</span>
            <span className="clock">{clock(remaining)}</span>
          </div>
          <div className="word-options">
            {options.map((word, index) => (
              <button
                key={word}
                className={secret === word ? "chosen" : ""}
                onClick={() => {
                  setChosen(index);
                  setCustom("");
                }}
              >
                <BookOpen size={20} />
                <strong>{word}</strong>
                <small>{word.length} letters</small>
              </button>
            ))}
          </div>
          <button
            className="text-button"
            onClick={() => {
              setOptions(draw(-1, used));
              setChosen(0);
              setCustom("");
            }}
          >
            <RefreshCw size={14} /> New hand
          </button>
          <label className="field-label" htmlFor="secret">
            Custom word
          </label>
          <input
            id="secret"
            value={custom}
            onChange={(event) => setCustom(event.target.value)}
            placeholder="Your own word"
          />
          {suggestion && (
            <button className="text-button" onClick={() => setCustom(suggestion)}>
              Use {suggestion}?
            </button>
          )}
          {!allowed && (
            <p role="status">
              {used.includes(secret)
                ? "Already played."
                : "Choose a recognised word with at least two letters."}
            </p>
          )}
          <label className="selection-prophecy">
            Prophecy · +15 if correct
            <select
              aria-label="Prophecy: who solves first?"
              value={prophecy}
              onChange={(event) => setProphecy(event.target.value)}
            >
              <option value="">No prediction</option>
              {roster
                .filter((player) => player.id !== "you")
                .map((player) => (
                  <option key={player.id} value={player.id}>
                    {player.name} solves first
                  </option>
                ))}
            </select>
          </label>
          <DecreeGuide cards={cards} />
          <DecreeHand cards={cards} />
          <div className="selection-actions">
            <Btn secondary onClick={() => begin(draw(-1, used)[0]!, "mia")}>
              Abdicate
            </Btn>
            <Btn disabled={!allowed} onClick={() => begin(secret, "you")}>
              <Crown size={16} /> Lock the word
            </Btn>
          </div>
        </section>
      </div>
    );
  if (round.done)
    return (
      <Results
        rounds={[...history, round]}
        house={settings.house}
        leave={leave}
        replay={next}
        reveal
      />
    );
  return (
    <Board
      round={round}
      settings={settings}
      number={history.length + 1}
      limit={limit}
      now={() => (performance.now() - started.current) / 1000}
      update={(action) => {
        const copy = structuredClone(round);
        advance(copy, (performance.now() - started.current) / 1000, words);
        if (!copy.done) action?.(copy);
        setRound(copy);
      }}
    />
  );
}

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

function DecreeHand({
  cards,
  round,
  play,
}: {
  cards: Card[];
  round?: Round;
  play?: (card: Card) => void;
}) {
  return (
    <div className="decree-hand">
      {cards.map((card) => {
        const [Icon, description] = cardFaces[card];
        const { name, effect, reward, seconds } = decrees[card];
        const status =
          round?.active?.card === card
            ? "Active"
            : round?.used.includes(card)
              ? "Played"
              : card === "early" && round && round.elapsed >= 10
                ? "Expired"
                : "";
        const face = (
          <>
            <Icon size={21} aria-hidden="true" />
            <strong>{name}</strong>
            <span>{description}</span>
            <b>{status || `+${reward} · ${seconds}s`}</b>
          </>
        );
        return round && play ? (
          <button
            type="button"
            key={card}
            className="decree-card"
            title={effect}
            disabled={!canPlay(round, card)}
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

function DecreeGuide({ cards }: { cards: Card[] }) {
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

function Board({
  round,
  settings,
  number,
  limit,
  update,
  now,
}: {
  round: Round;
  settings: Settings;
  number: number;
  limit: number;
  now: () => number;
  update: (action?: (current: Round) => void) => void;
}) {
  const [chat, setChat] = useState("");
  const [draft, setDraft] = useState("");
  const [writing, setWriting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [expanded, setExpanded] = useState(false);
  const feed = useRef<HTMLDivElement>(null);
  const board = round.boards[0]!;
  const mine = round.monarch === "you",
    chatOnly = mine || round.awards["you"]!.solvedAt !== null;
  const chatting = writing || chatOnly;
  const input = useRef<HTMLInputElement>(null);
  const guessText = draft || board.prefix;
  const outdated = !guessText.startsWith(board.prefix);
  const evidence = useRef({ text: "", time: 0 });
  function resetDraft() {
    setDraft("");
    setFeedback("");
    evidence.current = { text: "", time: 0 };
    input.current?.focus();
  }
  function edit(text: string) {
    if (chatting) {
      setChat(text);
      return;
    }
    const value = text.toUpperCase();
    if (board.prefix.startsWith(value)) {
      resetDraft();
      return;
    }
    if (!outdated && !value.startsWith(board.prefix)) return;
    if (!evidence.current.text.startsWith(board.prefix) || value.length <= board.prefix.length)
      evidence.current = { text: value, time: now() };
    else if (
      !round.discoveries.some(
        (item) =>
          item.time > evidence.current.time && evidence.current.text.startsWith(item.prefix),
      )
    )
      evidence.current = { text: value, time: now() };
    setDraft(value);
  }
  const groups = scoreGroups(round, settings.house, true);
  const order = groups[0]!.members;
  const position = order.findIndex((player) => player.id === "you");
  const messages = round.feed.filter((entry) => entry.side !== 1);
  const active = round.active;
  useEffect(() => {
    const timer = setTimeout(() => update(), 250);
    return () => clearTimeout(timer);
  }, [update]);
  useEffect(() => {
    if (feed.current) feed.current.scrollTop = feed.current.scrollHeight;
  }, [messages.length]);
  function send() {
    if (chatting) {
      if (!chat.trim()) return;
      if (
        chat
          .toUpperCase()
          .replace(/[^A-Z]/g, "")
          .includes(round.secret)
      ) {
        setFeedback("Keep the secret until the reveal.");
        return;
      }
      update((current) =>
        current.feed.push({ id: "you", text: chat.trim(), kind: "chat", side: 0, points: 0 }),
      );
      setChat("");
      setFeedback("");
    } else
      update((current) => {
        const error = guess(current, "you", guessText, words.valid, evidence.current);
        setFeedback(
          error ||
            (current.awards["you"]!.solvedAt !== null
              ? "Solved!"
              : current.first
                ? "Private guess received."
                : ""),
        );
        if (!error) {
          setDraft("");
          evidence.current = { text: "", time: 0 };
        }
      });
  }
  return (
    <>
      <section className={`game-stage ${round.first ? "stage-countdown" : ""}`}>
        <div className="stage-top">
          <span>
            Round {number}/{limit}
          </span>
          <span className="monarch-label">
            <Crown size={16} />
            {nameOf(round, round.monarch)}
          </span>
          <DiscoverySound
            visible={
              board.prefix.length +
              Number(round.randomIndex >= board.prefix.length) +
              Number(
                round.last &&
                  board.prefix.length < round.secret.length &&
                  round.randomIndex !== round.secret.length - 1,
              )
            }
          />
          <span className="clock">{clock(Math.ceil(round.deadline - round.elapsed))}</span>
        </div>
        <div className="stage-middle">
          <Tiles
            prefix={board.prefix}
            lengthKnown={board.lengthKnown}
            finalKnown={round.last}
            revealedIndex={round.randomIndex}
            secret={round.secret}
          />
        </div>
        <div className="clue-bar">
          <span>
            {round.first
              ? "Final guesses · private"
              : round.teams
                ? `${settings.house} · ${letters(board.prefix.length)}`
                : board.lengthKnown
                  ? letters(round.secret.length)
                  : "Hidden length"}
            {round.vowels && ` · ${round.secret.match(/[AEIOU]/g)?.length ?? 0} vowels`}
          </span>
          {round.teams && (
            <span>
              {rival(settings.house)} · {letters(round.boards[1]!.prefix.length)}
            </span>
          )}
          {active && (
            <span>
              {decrees[active.card].name} +{decrees[active.card].reward}{" "}
              <progress
                max={decrees[active.card].seconds}
                value={decrees[active.card].seconds - active.end + round.elapsed}
              />{" "}
              {Math.ceil(active.end - round.elapsed)}s
            </span>
          )}
        </div>
      </section>
      {mine && (
        <section className="local-crown panel">
          <div className="decree-toolbar">
            <strong>
              {round.secret} · {round.awards["you"]!.survival} pts
            </strong>
            <DecreeGuide cards={round.cards} />
            {!board.lengthKnown && !round.first && (
              <button
                onClick={() =>
                  update((current) => {
                    current.boards[0]!.lengthKnown = true;
                  })
                }
              >
                Free length clue
              </button>
            )}
          </div>
          <DecreeHand
            cards={round.cards}
            round={round}
            play={(card) => update((current) => playCard(current, card))}
          />
        </section>
      )}
      <div className="game-columns">
        <aside className={`standings panel ${expanded ? "expanded" : ""}`}>
          <button
            className="standings-mobile"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            <span>
              {round.teams
                ? `House ${settings.house} · ${groups[0]!.points} pts`
                : position === 0
                  ? `#2 ${order[1]!.name} · ${order[1]!.points}`
                  : `#1 ${order[0]!.name} · ${order[0]!.points}`}
            </span>
            <ChevronDown size={16} />
            <strong>
              #{position + 1} You · {order[position]!.points}
            </strong>
          </button>
          {!round.teams && (
            <div className="standings-heading">
              <h2>Order of Succession</h2>
            </div>
          )}
          <div className="rank-list">
            {groups.map((group) => (
              <section key={group.name}>
                {group.name && <HouseHeading name={group.name} points={group.points} />}
                {group.members.map((player, index) => (
                  <div
                    className={`rank-row ${player.id === "you" ? "is-you" : ""}`}
                    key={player.id}
                  >
                    {!group.hidden && <span>{index + 1}</span>}
                    <Avatar player={player} />
                    <strong>{player.name}</strong>
                    {round.monarch === player.id && <Crown size={14} />}
                    {!group.hidden && <b>{player.points}</b>}
                  </div>
                ))}
              </section>
            ))}
          </div>
        </aside>
        <section className="feed-panel panel">
          <div className="feed-heading">
            <h2>{round.teams ? settings.house : "Court"} guesses & chat</h2>
            <span>Local practice</span>
          </div>
          <div ref={feed} className="feed-messages" role="log">
            {messages.length === 0 && (
              <div className="system-message">
                {nameOf(round, round.monarch)} chose a word starting with {round.secret[0]}.
              </div>
            )}
            {messages.map((entry, index) => {
              const player = round.roster.find((item) => item.id === entry.id);
              if (!player)
                return (
                  <div key={index} className="system-message">
                    {entry.text}
                  </div>
                );
              let match = 0;
              while (match < entry.text.length && round.secret[match] === entry.text[match])
                match++;
              return (
                <div key={index} className="feed-row">
                  <Avatar player={player} />
                  <strong className="feed-name">{player.name}</strong>
                  {entry.kind === "chat" ? (
                    <span className="chat-text">{entry.text}</span>
                  ) : (
                    <span className="guess-word">
                      <b>{entry.text.slice(0, match)}</b>
                      {entry.text.slice(match)}
                    </span>
                  )}
                  {entry.points > 0 && <span className="points">+{entry.points}</span>}
                </div>
              );
            })}
          </div>
          <div className="composer-area">
            {feedback && (
              <p className="composer-feedback" role="status">
                {feedback}
              </p>
            )}
            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
            >
              <button
                type="button"
                disabled={chatOnly}
                className={`chat-toggle ${chatting ? "selected" : ""}`}
                aria-label={chatting ? "Switch to guessing" : "Switch to chat"}
                onClick={() => {
                  setWriting(!writing);
                  setFeedback("");
                }}
              >
                <MessageCircle />
              </button>
              <div className="composer-input">
                {!chatting && outdated ? (
                  <button
                    type="button"
                    className="reset-draft"
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={resetDraft}
                  >
                    <RotateCcw size={12} /> Use {board.prefix}
                  </button>
                ) : (
                  <label htmlFor="local-entry">{chatting ? "CHAT" : "YOUR GUESS"}</label>
                )}
                <input
                  ref={input}
                  id="local-entry"
                  aria-label={chatting ? "Chat" : "Your guess"}
                  onKeyDown={(event) => {
                    if (!chatting && event.key === "Escape") resetDraft();
                  }}
                  autoComplete="off"
                  autoCapitalize={chatting ? "sentences" : "characters"}
                  autoCorrect={chatting ? "on" : "off"}
                  spellCheck={chatting}
                  enterKeyHint="send"
                  value={chatting ? chat : guessText}
                  placeholder={chatting ? "Message the court" : board.prefix}
                  onChange={(event) => edit(event.target.value)}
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

function Lexicon({ word }: { word: string }) {
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const items: unknown = JSON.parse(localStorage.getItem("court-lexicon") ?? "[]");
      return Array.isArray(items)
        ? items.filter((item) => typeof item === "string" && Object.hasOwn(definitions, item))
        : [];
    } catch {
      return [];
    }
  });
  const [failed, setFailed] = useState(false);
  function toggle() {
    const next = saved.includes(word) ? saved.filter((item) => item !== word) : [word, ...saved];
    try {
      localStorage.setItem("court-lexicon", JSON.stringify(next));
      setSaved(next);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return (
    <div className="local-books">
      {definitions[word] && (
        <button className="text-button" onClick={toggle}>
          <BookOpen size={16} />
          {saved.includes(word) ? "Remove from Royal Lexicon" : "Save to Royal Lexicon"}
        </button>
      )}
      {failed && <p role="status">Device storage unavailable.</p>}
      {saved.length > 0 && (
        <details>
          <summary>Royal Lexicon ({saved.length})</summary>
          {saved.map((item) => (
            <p key={item}>
              <strong>{item}</strong> · {definitions[item]}
            </p>
          ))}
        </details>
      )}
      <details>
        <summary>Word list licence</summary>
        <small>{dictionaryNotice}</small>
      </details>
    </div>
  );
}

function Results({
  rounds,
  house,
  leave,
  replay,
  reveal = false,
}: {
  rounds: Round[];
  house: string;
  leave: () => void;
  replay: () => void;
  reveal?: boolean;
}) {
  const last = rounds.at(-1)!;
  const order = standings(last);
  const discoveries = order.map((player) => ({
    name: player.name,
    count: rounds.reduce((sum, item) => sum + item.awards[player.id]!.discovered, 0),
  }));
  const most = Math.max(...discoveries.map((item) => item.count));
  const mine = rounds.map((item) => item.awards["you"]!);
  const groups = scoreGroups(last, house);
  const scores = groups.map((group) => group.points);
  const winners = last.teams
    ? scores[0] === scores[1]
      ? "Tied houses"
      : `House ${scores[0]! > scores[1]! ? house : rival(house)}`
    : order
        .filter((player) => player.points === order[0]!.points)
        .map((player) => player.name)
        .join(" & ");
  const shared = (reveal ? [last] : rounds).flatMap((item) =>
    item.feed
      .filter(
        (entry) =>
          entry.id === "you" &&
          entry.kind === "guess" &&
          item.feed.some(
            (other) =>
              other.side === 0 &&
              other.id !== "you" &&
              other.text === entry.text &&
              other.kind === "guess",
          ),
      )
      .map((entry) => entry.text),
  );
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">{reveal ? "Round reveal" : "Coronation"}</span>
        <h1>{reveal ? last.secret : winners}</h1>
        <p>{reveal ? (definitions[last.secret] ?? "Custom word") : "Final standings"}</p>
      </div>
      <section className="panel local-results">
        {reveal && (
          <p>
            {last.first
              ? `${nameOf(last, last.first)} solved first at ${Math.floor(last.awards[last.first]!.solvedAt!)}s.`
              : "Time expired."}{" "}
            {last.prophecy &&
              `Prophecy: ${nameOf(last, last.prophecy)} ${last.prophecy === last.first ? "(+15)" : ""}`}
          </p>
        )}
        {groups.map((group) => (
          <section key={group.name}>
            {group.name && <HouseHeading name={group.name} points={group.points} />}
            {group.members.map((player) => {
              const award = last.awards[player.id]!;
              return (
                <div className="rank-row" key={player.id}>
                  <Avatar player={player} />
                  <strong>{player.name}</strong>
                  <small>
                    {reveal
                      ? player.id === last.monarch
                        ? `${award.survival} survival + ${award.bonus} bonus`
                        : `${award.letters} discovery + ${award.completion} solve`
                      : `${rounds.filter((item) => item.awards[player.id]!.solvedAt !== null).length} solves`}
                  </small>
                  <b>{reveal ? `+${total(award)}` : player.points}</b>
                </div>
              );
            })}
          </section>
        ))}
        {!reveal && most > 0 && (
          <p>
            Royal Honours · Trailblazer:{" "}
            {discoveries
              .filter((item) => item.count === most)
              .map((item) => item.name)
              .join(" & ")}{" "}
            ({letters(most)})
          </p>
        )}
        {!reveal && (
          <p>
            Your court record · {mine.reduce((sum, item) => sum + item.guesses, 0)} guesses ·{" "}
            {letters(mine.reduce((sum, item) => sum + item.discovered, 0))} discovered ·{" "}
            {mine.filter((item) => item.solvedAt !== null).length} solves
          </p>
        )}
        {!!shared.length && <p>Shared guesses: {[...new Set(shared)].join(", ")}</p>}
        {reveal && <Lexicon word={last.secret} />}
        <div className="page-actions">
          <Btn secondary onClick={leave}>
            Lobby
          </Btn>
          <Btn onClick={replay}>{reveal ? "Continue" : "Rematch"}</Btn>
        </div>
      </section>
    </>
  );
}
