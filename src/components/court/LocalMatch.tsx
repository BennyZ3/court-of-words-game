import { useEffect, useRef, useState } from "react";
import {
  Crown,
  RefreshCw,
  MessageCircle,
  Send,
  ChevronDown,
  BookOpen,
  RotateCcw,
} from "lucide-react";
import entries from "an-array-of-english-words/index.json";
import { players, type Player } from "@/lib/court/sample";
import { adapt } from "@/lib/court/adaptive";
import { rememberWord, seenWords } from "@/lib/court/seen";
import { lookUp, type Found } from "@/lib/court/lookup";
import {
  advance,
  deal,
  definitions,
  dictionary,
  draw,
  newDeck,
  shuffle,
  spoils,
} from "@/lib/court/words";
import {
  createRound,
  guess,
  side,
  standings,
  canPlay,
  playCard,
  helps,
  letterNotes,
  lettersFound,
  openingCategory,
  decrees,
  selectionSeconds,
  total,
  type Round,
  type Card,
  type Settings,
} from "@/lib/court/engine";
import { honours, record, type Tally } from "@/lib/court/honours";
import { guessFeedback, nudge, hasGuessed, rememberGuess } from "@/lib/court/hints";
import { Avatar, type Mood } from "./Avatar";
import { Btn, Tiles } from "./CourtPreview";
import { DecreeGuide, DecreeHand } from "./Decrees";
import { LetterNotes } from "./Assistance";
import { GuessWord } from "./GuessWord";
import { Honours } from "./Honours";
import { HowToPlay } from "./HowToPlay";
import { Lexicon } from "./Lexicon";
import { SolvedBanner } from "./SolvedBanner";
import { useReactions } from "./useReactions";
import { useNewest } from "./useNewest";
import { WordClues } from "./WordClues";
import { DiscoverySound } from "./DiscoverySound";

const words = dictionary(entries);
const isBot = (id: string) => id !== "you";
const hand = (level: number, used: string[]) => draw(level, used, seenWords());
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
  const limit = settings.rounds * (rotation ? players.length : 1);
  const roster = players.map((player) => ({ ...(player.id === "you" ? you : player), points: 0 }));
  const [history, setHistory] = useState<Round[]>([]);
  const [round, setRound] = useState<Round | null>(null);
  const [finished, setFinished] = useState(false);
  const [deck, setDeck] = useState(() => newDeck(settings.assists));
  const [options, setOptions] = useState(() => hand(settings.level, []));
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
  const levelAfter = (rounds: Round[]) =>
    settings.adaptive
      ? rounds.reduce((now, item) => adapt(now, item, isBot).level, settings.level)
      : settings.level;
  const level = levelAfter(history);
  const answer = round?.done ? round.secret : "";
  useEffect(() => rememberWord(answer), [answer]);
  const secret = custom.trim().toUpperCase() || options[chosen]!;
  const [lookups, setLookups] = useState<Record<string, Found>>({});
  const [choice, setChoice] = useState({ word: "", category: "" });
  const known = Object.hasOwn(definitions, secret);
  const lookup = Object.hasOwn(lookups, secret) ? lookups[secret] : undefined;
  const typed = !known && /^[A-Z]{2,30}$/.test(secret);
  const category = choice.word === secret ? choice.category : (lookup?.category ?? "");
  const found = { ...lookup, category };
  // Only dictionary words are looked up, so names and inside jokes stay on this device.
  const wanted = !round && !finished && typed && !lookup;
  useEffect(() => {
    if (!wanted) return;
    const timer = setTimeout(() => {
      const search = words.valid(secret) ? lookUp(secret) : Promise.resolve({});
      void search.then((result) => setLookups((all) => ({ ...all, [secret]: result })));
    }, 600);
    return () => clearTimeout(timer);
  }, [wanted, secret]);
  const { cards } = deal(deck, secret, found);
  const suggestion = words.suggest(secret);
  const allowed =
    /^[A-Z]{2,}$/.test(secret) &&
    !used.includes(secret) &&
    (settings.bypass || words.valid(secret));
  function begin(answer: string, host: string) {
    const dealt = deal(deck, answer, answer === secret ? found : {});
    const prediction =
      host === "you" ? prophecy : host ? shuffle(order.filter((id) => id !== host))[0]! : "";
    started.current = performance.now();
    const opened = createRound(
      answer,
      host,
      previous ? standings(previous) : roster,
      teams ? settings.teammates : false,
      prediction,
      dealt.cards,
      dealt.clues,
      settings.assists,
    );
    setRound(opened);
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
    setDeck(newDeck(settings.assists));
    setRemaining(selectionSeconds);
    setProphecy("");
    setOptions(hand(levelAfter([...history, round]), [...used, round.secret]));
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
          setOptions(hand(settings.level, []));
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
              setOptions(hand(level, used));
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
          {typed && allowed && (
            <WordClues
              found={lookup}
              category={category}
              onCategory={(value) => setChoice({ word: secret, category: value })}
            />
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
            <Btn secondary onClick={() => begin(hand(level, used)[0]!, "mia")}>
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
        shift={
          settings.adaptive && history.length + 1 < limit
            ? adapt(level, round, isBot).note
            : undefined
        }
      />
    );
  return (
    <Board
      round={round}
      settings={settings}
      number={history.length + 1}
      limit={limit}
      leave={leave}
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

function Board({
  round,
  settings,
  number,
  limit,
  leave,
  update,
  now,
}: {
  round: Round;
  settings: Settings;
  number: number;
  limit: number;
  leave: () => void;
  now: () => number;
  update: (action?: (current: Round) => void) => void;
}) {
  const [chat, setChat] = useState("");
  const [draft, setDraft] = useState("");
  const [writing, setWriting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [practised, setPractised] = useState(hasGuessed);
  const [expanded, setExpanded] = useState(false);
  const board = round.boards[0]!;
  const mine = round.monarch === "you",
    solved = round.awards["you"]!.solvedAt !== null,
    chatOnly = mine || solved;
  const chatting = writing || chatOnly;
  const input = useRef<HTMLInputElement>(null);
  const free = helps(round.assists, "anyWord");
  const opening = free ? "" : board.prefix;
  const guessText = draft || opening;
  const outdated = !guessText.startsWith(opening);
  const notes = letterNotes(round, 0);
  const category = openingCategory(round);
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
    if (free ? !value : board.prefix.startsWith(value)) {
      resetDraft();
      return;
    }
    if (!outdated && !value.startsWith(opening)) return;
    if (!evidence.current.text.startsWith(board.prefix) || value.length <= board.prefix.length)
      evidence.current = { text: value, time: now() };
    else if (
      !round.discoveries.some(
        (item) =>
          item.by !== "you" &&
          item.side === 0 &&
          item.time > evidence.current.time &&
          evidence.current.text.startsWith(item.prefix),
      )
    )
      evidence.current = { text: value, time: now() };
    setDraft(value);
    setFeedback("");
  }
  const hint =
    feedback ||
    (chatting || practised
      ? ""
      : `Type any word${free ? "" : ` starting with ${board.prefix}`}, then send it.`);
  const groups = scoreGroups(round, settings.house, true);
  const order = groups[0]!.members;
  const position = order.findIndex((player) => player.id === "you");
  const messages = round.feed.filter((entry) => entry.side !== 1);
  const reaction = useReactions(round.feed.map((entry, key) => ({ ...entry, key })));
  const seat = (id: string) => round.roster.find((player) => player.id === id);
  const king = seat(round.monarch);
  /** Uses only what the whole court may know: a later solve, or who won for a house, is private. */
  function mood(id: string): Mood | undefined {
    if ((id === round.first && !round.teams) || (id === "you" && solved)) return "delighted";
    if (round.first && id !== round.monarch) return "focused";
    return reaction(id);
  }
  const feed = useNewest(messages.length);
  const active = round.active;
  useEffect(() => {
    const timer = setTimeout(() => update(), 250);
    return () => clearTimeout(timer);
  }, [update]);
  function send() {
    if (chatting) {
      if (!chat.trim()) return;
      if (spoils(chat, round.secret, chatOnly)) {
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
              : current.awards["you"]!.near
                ? nudge
                : current.first
                  ? "Not the word. Try again!"
                  : guessFeedback(
                      current.feed.at(-1)?.found ?? 0,
                      current.feed.at(-1)?.points ?? 0,
                    )),
        );
        if (!error) {
          setPractised(true);
          rememberGuess();
          setDraft("");
          evidence.current = { text: "", time: 0 };
        }
      });
  }
  return (
    <>
      <section
        className={`game-stage ${round.first ? "stage-countdown" : ""}`}
        data-house={round.teams ? settings.house : undefined}
      >
        <div className="stage-top">
          <span>
            Round {number}/{limit}
          </span>
          <span className="monarch-label">
            {king ? <Avatar player={king} mood={mood(king.id)} crowned /> : <Crown size={16} />}
            <span>{nameOf(round, round.monarch)}</span>
          </span>
          <DiscoverySound
            visible={
              lettersFound(board) +
              Number(
                round.randomIndex >= board.prefix.length &&
                  !board.placed?.includes(round.randomIndex),
              ) +
              Number(
                round.last &&
                  board.prefix.length < round.secret.length &&
                  !board.placed?.includes(round.secret.length - 1) &&
                  round.randomIndex !== round.secret.length - 1,
              )
            }
            solved={solved ? 2 : Number(!!round.first)}
          />
          <span className="clock">{clock(Math.ceil(round.deadline - round.elapsed))}</span>
        </div>
        <div className="stage-middle">
          <Tiles
            prefix={board.prefix}
            lengthKnown={board.lengthKnown}
            finalKnown={round.last}
            placed={[round.randomIndex, ...(board.placed ?? [])]}
            fresh={board.fresh}
            secret={round.secret}
          />
        </div>
        {round.first && (
          <SolvedBanner
            winner={
              round.teams
                ? `House ${side(round, round.first) ? rival(settings.house) : settings.house}`
                : nameOf(round, round.first)
            }
            face={solved ? seat("you") : round.teams ? undefined : seat(round.first)}
            solved={solved}
            guessing={!chatOnly}
          />
        )}
        <div className="clue-bar">
          <span>
            {round.teams
              ? `${settings.house} · ${letters(lettersFound(board))}`
              : board.lengthKnown
                ? letters(round.secret.length)
                : "Hidden length"}
            {category && ` · ${category}`}
            {round.vowels && ` · ${round.secret.match(/[AEIOU]/g)?.length ?? 0} vowels`}
          </span>
          {round.teams && (
            <span>
              {rival(settings.house)} · {letters(lettersFound(round.boards[1]!))}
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
          <span className="compact-rank">
            #{position + 1} You · {order[position]!.points}
          </span>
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
            state={(card) => ({
              enabled: canPlay(round, card),
              status:
                round.active?.card === card
                  ? "Active"
                  : round.used.includes(card)
                    ? "Played"
                    : card === "early" && round.elapsed >= 10
                      ? "Expired"
                      : "",
            })}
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
                    <Avatar
                      player={player}
                      mood={group.hidden ? undefined : mood(player.id)}
                      crowned={round.monarch === player.id}
                    />
                    <strong>{player.name}</strong>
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
            <HowToPlay />
            <button className="text-button" onClick={leave}>
              Leave
            </button>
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
                  <Avatar
                    player={player}
                    mood={mood(player.id)}
                    crowned={round.monarch === player.id}
                  />
                  <strong className="feed-name">{player.name}</strong>
                  {entry.kind === "chat" ? (
                    <span className="chat-text">{entry.text}</span>
                  ) : (
                    <GuessWord text={entry.text} marks={entry.marks} match={match} />
                  )}
                  {entry.points > 0 && <span className="points">+{entry.points}</span>}
                </div>
              );
            })}
          </div>
          <div className="composer-area">
            {notes && !chatOnly && <LetterNotes notes={notes} />}
            {hint && (
              <p className="composer-feedback" role="status">
                {hint}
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
                  placeholder={chatting ? "Message the court" : opening || "Any word"}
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

function Results({
  rounds,
  house,
  leave,
  replay,
  reveal = false,
  shift,
}: {
  rounds: Round[];
  house: string;
  leave: () => void;
  replay: () => void;
  reveal?: boolean;
  /** With adaptive difficulty, where the next word's level is heading. */
  shift?: string | undefined;
}) {
  const last = rounds.at(-1)!;
  const order = standings(last);
  const tally: Tally = { stats: {}, twins: {} };
  if (!reveal) for (const item of rounds) record(tally, item);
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
  // The crown passes from the round's Monarch to the winner, or the winning house, at the end.
  const crowned = (player: Player) => {
    if (reveal) return player.id === last.monarch;
    if (!last.teams) return player.points === order[0]!.points;
    const house = side(last, player.id);
    return scores[house]! > scores[1 - house]!;
  };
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
        <p>
          {reveal
            ? (definitions[last.secret] ??
              last.clues.definition?.replace("Definition: ", "") ??
              "Custom word")
            : "Final standings"}
        </p>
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
        {shift && <p className="level-shift">{shift}</p>}
        {groups.map((group) => (
          <section key={group.name}>
            {group.name && <HouseHeading name={group.name} points={group.points} />}
            {group.members.map((player) => {
              const award = last.awards[player.id]!;
              return (
                <div className="rank-row" key={player.id}>
                  <Avatar
                    player={player}
                    crowned={crowned(player)}
                    mood={
                      reveal
                        ? award.solvedAt !== null
                          ? "delighted"
                          : undefined
                        : crowned(player)
                          ? "delighted"
                          : undefined
                    }
                  />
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
        <Honours
          honours={honours(tally)}
          players={order}
          name={(id) => nameOf(last, id)}
          me="you"
        />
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
