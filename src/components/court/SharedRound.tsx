import { useEffect, useRef, useState } from "react";
import { Crown, MessageCircle, RefreshCw, Send } from "lucide-react";
import type { RoomView } from "@/lib/court/rooms.server";
import { decrees, total } from "@/lib/court/engine";
import { rememberWord } from "@/lib/court/seen";
import { deal, definitions } from "@/lib/court/words";
import { guessFeedback, nudge, hasGuessed, rememberGuess } from "@/lib/court/hints";
import { Avatar, type Mood } from "./Avatar";
import { Btn, Tiles } from "./CourtPreview";
import { CourtMenu, type Send as SendAction } from "./CourtMenu";
import { DecreeGuide, DecreeHand } from "./Decrees";
import { DiscoverySound } from "./DiscoverySound";
import { LetterNotes } from "./Assistance";
import { GuessWord } from "./GuessWord";
import { Honours } from "./Honours";
import { HowToPlay } from "./HowToPlay";
import { Lexicon } from "./Lexicon";
import { SolvedBanner } from "./SolvedBanner";
import { useReactions } from "./useReactions";
import { GuessTools } from "./GuessTools";
import { useGuessBox } from "./useGuessBox";
import { useNewest } from "./useNewest";
import { WordClues } from "./WordClues";

type Game = NonNullable<RoomView["game"]>;
type Phase<Name extends Game["phase"]> = Extract<Game, { phase: Name }>;
type Common = {
  view: RoomView;
  send: SendAction;
  busy: boolean;
  muted: string[];
  onMute: (id: string) => void;
};
const count = (amount: number, noun: string) => `${amount} ${noun}${amount === 1 ? "" : "s"}`;

export function SharedRound({
  game,
  notice,
  onDraft,
  ...common
}: Common & { game: Game; notice: string; onDraft: (text: string) => void }) {
  const name = (id: string) => game.names[id] ?? "Royal Oracle";
  if (game.phase === "selection") return <Selection {...common} game={game} name={name} />;
  if (game.phase === "reveal") return <Reveal {...common} game={game} name={name} />;
  return <Play {...common} game={game} name={name} notice={notice} onDraft={onDraft} />;
}
type Named = { name: (id: string) => string };

function Selection({
  game,
  name,
  view,
  send,
  busy,
  ...menu
}: Common & Named & { game: Phase<"selection"> }) {
  const [text, setText] = useState("");
  const [prediction, setPrediction] = useState("");
  const mine = game.monarch === view.me;
  const king = view.members.find((member) => member.id === game.monarch);
  const word = text.trim().toUpperCase();
  const custom = /^[A-Z]{2,30}$/.test(word) && !Object.hasOwn(definitions, word);
  const found = Object.hasOwn(game.lookups, word) ? game.lookups[word] : undefined;
  const [choice, setChoice] = useState({ word: "", category: "" });
  const category = choice.word === word ? choice.category : (found?.category ?? "");
  const { cards } = deal(game.deck, word, { ...found, category });
  const wanted = mine && custom && !found;
  const ask = useRef(send);
  useEffect(() => {
    ask.current = send;
  });
  useEffect(() => {
    if (!wanted) return;
    // Waits for a pause in typing, so half-written words are not looked up.
    const timer = setInterval(() => void ask.current("lookup", { text: word }), 700);
    return () => clearInterval(timer);
  }, [wanted, word]);
  return (
    <div className="selection-wrap">
      <div className="page-heading">
        <span className="eyebrow">
          Round {game.turn}/{game.limit} · {game.seconds}s
        </span>
        {king && <Avatar player={king} large crowned />}
        <h1>{mine ? "Choose your word" : `${name(game.monarch)} is choosing`}</h1>
        <CourtMenu view={view} send={send} busy={busy} {...menu} />
      </div>
      {mine && (
        <section className="panel selection-panel">
          <div className="word-options">
            {game.options.map((option) => (
              <button
                key={option}
                className={option === word ? "chosen" : ""}
                aria-pressed={option === word}
                onClick={() => setText(option)}
              >
                <strong>{option}</strong>
                <small>{option.length} letters</small>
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
            <RefreshCw size={14} /> New hand
          </button>
          <input
            aria-label="Secret word"
            placeholder="Or type your own word"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={30}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          {view.members.length > 2 && (
            <label className="selection-prophecy">
              Prophecy · +15 if correct
              <select
                aria-label="Prophecy: who solves first?"
                value={prediction}
                onChange={(event) => setPrediction(event.target.value)}
              >
                <option value="">No prediction</option>
                {view.members
                  .filter((member) => member.id !== view.me)
                  .map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} solves first
                    </option>
                  ))}
              </select>
            </label>
          )}
          {custom && (
            <WordClues
              found={found}
              category={category}
              onCategory={(value) => setChoice({ word, category: value })}
            />
          )}
          {word.length > 1 && (
            <>
              <DecreeGuide cards={cards} />
              <DecreeHand cards={cards} />
            </>
          )}
          <div className="selection-actions">
            <Btn secondary disabled={busy} onClick={() => void send("pass")}>
              Abdicate
            </Btn>
            <Btn
              disabled={busy || word.length < 2}
              onClick={() => void send("lock", { text, prediction, ...(custom && { category }) })}
            >
              <Crown size={16} /> Lock the word
            </Btn>
          </div>
        </section>
      )}
    </div>
  );
}

function Reveal({
  game,
  name,
  view,
  send,
  busy,
  ...menu
}: Common & Named & { game: Phase<"reveal"> }) {
  const here = new Set(view.members.map((member) => member.id));
  const awake = new Set(
    view.members.filter((member) => member.connected).map((member) => member.id),
  );
  const best = Math.max(
    ...game.results.filter((player) => here.has(player.id)).map((player) => player.points),
  );
  const winners = game.results
    .filter((player) => here.has(player.id) && player.points === best)
    .map((player) => player.name)
    .join(" & ");
  useEffect(() => rememberWord(game.answer), [game.answer]);
  const houses = game.houseScores;
  const victory = houses
    ? houses[0] === houses[1]
      ? "Tied houses"
      : `House ${view.houses[houses[0]! > houses[1]! ? 0 : 1]}`
    : winners;
  // The crown passes from the round's Monarch to the winner, or the winning house, at the end.
  const crowned = (player: (typeof game.results)[number]) =>
    !game.final
      ? player.id === game.monarch
      : houses
        ? houses[player.house]! > houses[1 - player.house]!
        : here.has(player.id) && player.points === best;
  const groups = houses
    ? [0, 1].map((house) => ({
        title: `House ${view.houses[house]}`,
        house: view.houses[house],
        points: houses[house],
        players: game.results.filter((player) => player.house === house),
      }))
    : [{ title: "", house: "", points: 0, players: game.results }];
  return (
    <div className="selection-wrap">
      <div className="page-heading">
        <span className="eyebrow">
          Round {game.turn}/{game.limit} · {game.final ? "Coronation" : "Reveal"}
        </span>
        <h1>{game.answer}</h1>
        <p>{game.definition}</p>
        <CourtMenu view={view} send={send} busy={busy} {...menu} />
      </div>
      <section className="panel local-results">
        {game.final && (
          <h2 className="victory">
            <Crown size={22} /> Victory: {victory}
          </h2>
        )}
        <p>
          {game.first ? `${name(game.first)} solved first at ${game.solvedAt}s.` : "Time expired."}{" "}
          {game.prophecy &&
            `Prophecy: ${name(game.prophecy)}${game.prophecy === game.first ? " (+15)" : ""}`}
        </p>
        {game.shift && <p className="level-shift">{game.shift}</p>}
        {groups.map((group) => (
          <section key={group.title}>
            {group.title && (
              <h3 className="house-heading" data-house={group.house}>
                {group.title}
                <span>{group.points} pts in total</span>
              </h3>
            )}
            {group.players.map((player) => {
              const award = game.awards[player.id]!;
              return (
                <div className="rank-row" key={player.id}>
                  <Avatar
                    player={player}
                    crowned={crowned(player)}
                    mood={
                      !awake.has(player.id)
                        ? "asleep"
                        : award.solvedAt !== null || (game.final && crowned(player))
                          ? "delighted"
                          : undefined
                    }
                  />
                  <strong>
                    {player.name}
                    {!here.has(player.id) && " (left)"}
                  </strong>
                  <small>
                    {player.id === game.monarch
                      ? `${award.survival} survival + ${award.bonus} bonus`
                      : `${award.letters} discovery + ${award.completion} solve`}{" "}
                    = +{total(award)}
                  </small>
                  <b>{player.points} pts</b>
                </div>
              );
            })}
          </section>
        ))}
        {game.matches.map(({ text, players }) => (
          <p key={text}>
            {players.map(name).join(" & ")} shared the guess <strong>{text}</strong>.
          </p>
        ))}
        <Honours honours={game.honours} players={game.results} name={name} me={view.me} />
        {game.stats && (
          <p>
            Your court record · {game.stats.guesses}{" "}
            {game.stats.guesses === 1 ? "guess" : "guesses"} ·{" "}
            {count(game.stats.discovered, "letter")} discovered ·{" "}
            {count(game.stats.solves, "solve")}
          </p>
        )}
        <Lexicon word={game.answer} />
        <div className="page-actions">
          {view.me === view.host ? (
            <Btn disabled={busy} onClick={() => void send("next")}>
              {game.final ? "Return to lobby" : "Next round"}
            </Btn>
          ) : (
            <p>Waiting for {name(view.host)} to continue</p>
          )}
        </div>
      </section>
    </div>
  );
}

function Play({
  game,
  name,
  view,
  send,
  busy,
  notice,
  muted,
  onMute,
  onDraft,
}: Common & Named & { game: Phase<"active">; notice: string; onDraft: (text: string) => void }) {
  const [chat, setChat] = useState("");
  const [writing, setWriting] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [practised, setPractised] = useState(hasGuessed);
  /** The guess just accepted, until the player types again. */
  const [sent, setSent] = useState("");
  const messages = game.feed.filter((entry) => entry.kind !== "chat" || !muted.includes(entry.id));
  const feed = useNewest(messages.at(-1)?.key);
  const reaction = useReactions(game.feed);
  const mine = game.monarch === view.me;
  const chatOnly = mine || game.solved || game.watching;
  const chatting = writing || chatOnly;
  // Keep exactly what was typed: changing the case mid-word upsets some phone keyboards.
  const opening = game.anyWord ? "" : game.prefix;
  const box = useGuessBox(game.prefix, game.anyWord);
  const text = box.draft ?? "";
  const teams = game.rivalLetters !== null;
  const house = view.members.find((member) => member.id === view.me)?.house ?? 0;
  const position = game.scores.findIndex((player) => player.id === view.me);
  const leader = game.scores[0];
  const seat = (id: string) => view.members.find((member) => member.id === id);
  /** Uses only what the whole court may know: a later solve, or who won for a house, is private. */
  function mood(id: string): Mood | undefined {
    if (seat(id)?.connected === false) return "asleep";
    if (id === game.first || (id === view.me && game.solved)) return "delighted";
    if (game.first && id !== game.monarch) return "focused";
    return reaction(id);
  }
  const king = seat(game.monarch);
  // Only a guess counts as typing evidence, never a chat message.
  useEffect(() => {
    onDraft(chatOnly ? "" : text);
    return () => onDraft("");
  }, [text, chatOnly, onDraft]);
  function submit() {
    if (chatting) {
      if (!chat.trim()) return;
      void send("chat", { text: chat }).then((ok) => {
        if (ok) setChat((current) => (current === chat ? "" : current));
      });
    } else {
      const answered = box.dispatch();
      void send("guess", { text: box.text, draft: text }).then((ok) => {
        answered(ok);
        if (!ok) return;
        setSent(box.text.trim().toUpperCase());
        setPractised(true);
        rememberGuess();
      });
    }
  }
  const result = sent
    ? messages
        .filter((entry) => entry.kind === "guess" && entry.id === view.me && entry.text === sent)
        .at(-1)
    : undefined;
  const hint = chatting
    ? ""
    : sent && game.near
      ? nudge
      : result
        ? guessFeedback(result.found ?? 0, result.points)
        : sent && game.first
          ? "Not the word. Try again!"
          : practised
            ? ""
            : `Type any word${game.anyWord ? "" : ` starting with ${game.prefix}`}, then send it.`;
  const label = game.watching
    ? "WATCHING · YOU PLAY NEXT ROUND"
    : game.solved
      ? "SOLVED · CHAT"
      : chatting
        ? "CHAT"
        : "YOUR GUESS";
  return (
    <>
      <section
        className={`game-stage ${game.first ? "stage-countdown" : ""}`}
        data-house={teams ? view.houses[house] : undefined}
      >
        <div className="stage-top">
          <span>
            Round {game.turn}/{game.limit}
          </span>
          <span className="monarch-label">
            {king ? <Avatar player={king} mood={mood(king.id)} crowned /> : <Crown size={16} />}
            <span>{name(game.monarch)}</span>
          </span>
          <DiscoverySound
            visible={game.tiles.replaceAll("_", "").length}
            solved={game.solved ? 2 : Number(!!game.first)}
          />
          <CourtMenu view={view} send={send} busy={busy} muted={muted} onMute={onMute} compact />
          <span className="clock">{game.seconds}s</span>
        </div>
        <div className="stage-middle">
          <Tiles
            prefix={game.prefix}
            lengthKnown={game.lengthKnown}
            secret={game.tiles}
            placed={[...game.tiles].flatMap((letter, index) => (letter === "_" ? [] : [index]))}
            fresh={game.fresh}
          />
        </div>
        {game.first && (
          <SolvedBanner
            winner={game.winner}
            face={seat(game.solved ? view.me : game.first)}
            solved={game.solved}
            guessing={!chatOnly}
            // One guesser against the Monarch: nobody else is left to solve it.
            over={!!game.monarch && game.scores.length === 2}
          />
        )}
        <div className="clue-bar">
          <span>
            {game.active
              ? `${decrees[game.active.card].name} +${decrees[game.active.card].reward} · ${game.active.seconds}s`
              : game.lengthKnown
                ? count(game.tiles.length, "letter")
                : "Hidden length"}
            {game.category && ` · ${game.category}`}
            {game.vowels !== null && ` · ${count(game.vowels, "vowel")}`}
          </span>
          {teams && (
            <span>
              {view.houses[1 - house]} · {count(game.rivalLetters!, "letter")}
            </span>
          )}
          {position >= 0 && (
            <span className="compact-rank">
              {!teams && `#${position + 1} `}You · {game.scores[position]!.points}
            </span>
          )}
        </div>
      </section>
      {mine && (
        <section className="local-crown panel">
          <div className="decree-toolbar">
            <strong>{game.secret}</strong>
            <DecreeGuide cards={game.cards.map(({ card }) => card)} />
            {!game.lengthKnown && !game.first && (
              <button disabled={busy} onClick={() => void send("length")}>
                Free length clue
              </button>
            )}
          </div>
          <DecreeHand
            cards={game.cards.map(({ card }) => card)}
            state={(card) => {
              const { enabled, used } = game.cards.find((item) => item.card === card)!;
              return {
                enabled: enabled && !busy,
                status: game.active?.card === card ? "Active" : used ? "Played" : "",
              };
            }}
            play={(card) => void send("decree", { text: card })}
          />
        </section>
      )}
      <div className="game-columns">
        <aside className={`standings panel ${expanded ? "expanded" : ""}`}>
          <button
            className="standings-mobile"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <span>
              {teams
                ? `House ${view.houses[house]}`
                : leader && `#1 ${leader.name} · ${leader.points}`}
            </span>
            <strong>
              {position >= 0
                ? `#${position + 1} You · ${game.scores[position]!.points}`
                : "Watching"}
            </strong>
          </button>
          <div className="rank-list">
            {teams && (
              <h3 className="house-heading" data-house={view.houses[house]}>
                House {view.houses[house]}
                <span>Rival points hidden until reveal</span>
              </h3>
            )}
            {game.scores.map((player) => (
              <div className={`rank-row ${player.id === view.me ? "is-you" : ""}`} key={player.id}>
                <Avatar
                  player={player}
                  mood={mood(player.id)}
                  crowned={player.id === game.monarch}
                />
                <strong>{player.name}</strong>
                <b>{player.points}</b>
              </div>
            ))}
          </div>
        </aside>
        <section className="feed-panel panel">
          <div className="feed-heading">
            <h2>{teams ? `House ${view.houses[house]}` : "Guesses & chat"}</h2>
            <HowToPlay />
          </div>
          <div className="feed-messages" ref={feed} role="log">
            {messages.length === 0 && (
              <div className="system-message">
                {name(game.monarch)} chose a word starting with {game.prefix[0]}.
              </div>
            )}
            {messages.map((entry) => {
              const author = seat(entry.id);
              let match = 0;
              while (match < game.prefix.length && entry.text[match] === game.prefix[match])
                match++;
              return (
                <div className={entry.id ? "feed-row" : "system-message"} key={entry.key}>
                  {author && (
                    <Avatar
                      player={author}
                      mood={mood(author.id)}
                      crowned={author.id === game.monarch}
                    />
                  )}
                  {entry.id && <strong className="feed-name">{name(entry.id)}</strong>}
                  {entry.kind === "guess" ? (
                    <GuessWord text={entry.text} marks={entry.marks} match={match} />
                  ) : (
                    <span className="chat-text">{entry.text}</span>
                  )}
                  {entry.points > 0 && <span className="points">+{entry.points}</span>}
                </div>
              );
            })}
          </div>
          <div className="composer-area">
            {game.notes && !chatOnly && <LetterNotes notes={game.notes} />}
            {(notice || hint) && (
              <p className="composer-feedback" role="status">
                {notice || hint}
              </p>
            )}
            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                submit();
              }}
            >
              <button
                type="button"
                className={`chat-toggle ${chatting ? "selected" : ""}`}
                aria-label={chatting ? "Switch to guessing" : "Switch to chat"}
                disabled={chatOnly}
                onClick={() => setWriting(!writing)}
              >
                <MessageCircle />
              </button>
              <div className="composer-input">
                {chatting ? (
                  <label htmlFor="shared-entry">{label}</label>
                ) : (
                  <GuessTools
                    box={box}
                    prefix={game.prefix}
                    fill={() => {
                      box.fill();
                      document.getElementById("shared-entry")?.focus();
                    }}
                    clear={() => {
                      box.clear();
                      document.getElementById("shared-entry")?.focus();
                    }}
                  >
                    <label htmlFor="shared-entry">{label}</label>
                  </GuessTools>
                )}
                <input
                  id="shared-entry"
                  aria-label={chatting ? "Chat" : "Your guess"}
                  onKeyDown={(event) => {
                    if (!chatting && event.key === "Escape") box.reset();
                  }}
                  className={chatting ? "" : "guess-entry"}
                  autoComplete="off"
                  autoCapitalize={chatting ? "sentences" : "characters"}
                  autoCorrect={chatting ? "on" : "off"}
                  spellCheck={chatting}
                  enterKeyHint="send"
                  maxLength={chatting ? 256 : 64}
                  value={chatting ? chat : box.text}
                  placeholder={chatting ? undefined : opening || "Any word"}
                  onChange={(event) => {
                    setSent("");
                    if (chatting) setChat(event.target.value);
                    else box.type(event.target.value);
                  }}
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
