# Court of Words implementation plan

## Scope and source of truth

Build the Core social loop first. Preserve advanced mechanics in the architecture and roadmap, not as fake or disabled controls. The uploaded Court-of-Words.md overrides scripted-demo behaviour; all four screenshots establish the visual foundation. The project currently has no app source. No code, Cloud enablement, paid service or publishing is authorised by this planning step.

Priorities: authoritative timing, private answers, reliable multiplayer, mobile usability, then additional mechanics. Browser-based, British English, 4–10 guests, in person or remote, no installation or visible account registration.

## Four strangers: one Royal Rotation round

1. Ava creates a private court and shares its QR. Ben, Cara and Dev scan it; each chooses a name, colour and geometric face. A short code/link provides a camera-free alternative. Ava is host, not automatically Monarch. Everyone becomes ready; Ava starts one rotation, offering each guest the crown once, with passes allowed.
2. Ben accepts the crown. During the private 20-second selection he chooses CANDLE from three validated suggestions; rerolls and validated custom entry are available. Nobody else receives the suggestions or secret. Ben cannot guess. The public clock starts at 90 seconds; only C appears, with no empty tiles revealing length.
3. Ava submits CASTLE: the board becomes CA and she earns 10 for the new letter. Cara independently submits CASTLE while CA is current: accepted, no discovery points. This shared guess becomes social evidence, not a claim about their personalities. In this reduced milestone there is no draft-evidence grace award.
4. Dev submits CANDY: the board becomes CAND and he earns 20. At 45 seconds elapsed the server reveals length if it would not give away the solution. Drafts that still fit the prefix survive updates; incompatible drafts remain editable rather than silently submitting.
5. Ava submits CANDLE at 50 seconds elapsed. The server records first solve, announces Ava without posting the answer, and freezes prefixes, hints and Monarch earnings. The round now closes at 60 seconds elapsed, earlier than its original deadline. Cara solves 2 seconds later and Dev 5 seconds later; their guesses and completion awards stay private until reveal. Ava can chat but cannot guess again; answer spoilers are blocked.
6. At reveal everyone sees CANDLE and the score breakdown: Ava 10 discovery +20 final discoveries +100 completion; Cara 80 completion; Dev 20 discovery +60 completion; Ben 50 Monarch points. No 3+-letter bonus occurs in this example. The summary says “Ava and Cara both guessed CASTLE”, showing the actual evidence. Next crown offer follows the rotation; after all four offers, Coronation shows cumulative standings, matching-guess honours and a host rematch.

Names and this sequence are illustrative, not seeded players. Timing order is the server’s, not arrival animations or handset clocks.

## Smallest playable slice

- Create/join by QR, link or code; 4–10 seats, readiness, room settings, host transfer and capacity feedback. Joiners during play wait for a round boundary; never expose the active secret.
- Royal Rotation only; selectable rotation count, pass/Abdication, selection timeout and inter-round continuation. All-pass handling remains a decision below.
- Server-validated English secrets and guesses, minimum two letters, case-insensitive, compounds/plurals, no game length cap. Proper nouns, brands, phrases, repeat secrets and spelling bypass remain off.
- Consecutive prefix reveals only; locked-prefix prefill, repeats permitted, no penalties, 1-second submission cooldown. Only exact equality solves. Before length reveal STARFISH may expose STAR for secret STAR without solving; afterwards reject that longer full match privately.
- 90-second rounds; length at 45 seconds elapsed, final letter at 10 seconds remaining, neither if already known or solution-giving. Final-letter clues never extend the prefix. First solve freezes play discoveries and shortens the deadline to min(original deadline, first solve +10 seconds).
- Basic scoring: 10/new prefix letter, +10 for discovering 3+ in one guess including first solve; completion 100/80/60/40 at first/within 3s/through 6s/later while open; Monarch 1/second until first solve or timeout, rounded down once. No double awards. Completion totals cannot leak through live rankings.
- Combined guesses/chat feed, separate retained composer drafts, private rejection/solve feedback, text-only chat, server spoiler blocking, mute/report and host removal.
- Reconnect to the same seat and score; round reveal, next-role handoff, Coronation, evidence-based shared-guess summaries and rematch.

Explicitly deferred: voluntary hints and paid hint rates, Decrees, Prophecies, grace evidence, proposed first-only extras, other modes, rich dictionary metadata and long-term Lexicon. Do not show an active Decree bar until real Decrees exist.

## Visual contract

Carry the supplied identity into lobby, selection, reconnect, results and errors: dotted #111b1a background, #202c2b surfaces, #095844 emerald stage, #ffda5b gold, #83edc7 mint, #f3f6e9 text; crown beside italic Georgia title; cream dimensional letter tiles, yellow newest tile, crisp outlines, geometric colourful faces. Dark default with persisted light/dark preference.

Desktop retains board above Order of Succession and combined feed. Mobile retains leader/own-rank expandable strip and composer above the keyboard. Test 320px, long words, ten names, safe areas and keyboard scrolling. Do not steal focus. Label icons, provide keyboard operation, reduced motion, contrast and non-colour status cues. No Solo Demo, pause, prototype restart or in-game mode selector. Mode is selected in lobby; real rematches occur after results.

Rival Houses uses distinct house badges and private emerald/house-accent boards. Desktop never shows both actual prefixes to a participant: show their board and a rival discovered-count panel. Mobile uses their board plus rival-count strip, collapsible house standings and house-private feed. Both prefixes/totals may be compared only after reveal.

## Technical architecture

Proposed stack: TanStack Start web app plus Lovable Cloud database and private realtime. Scaffold only after approval, then enable Cloud before persistent gameplay. Verify guest identity support first: prefer supported anonymous sessions; otherwise use opaque secure guest sessions behind authenticated server endpoints, with scoped snapshots rather than unsafe direct subscriptions. No email/visible registration; no secret in browser storage. This alternative needs a security proof, not an assumption about built-in auth.

Separate room lifecycle, round state machine, word validation, scoring ledger, role succession, hints/Decrees, predictions, match evidence and access-controlled projections. Mode policies share the engine; Rival Houses has one round and separate house boards. Version the ruleset when a game starts; never change it mid-game.

    lobby -> selection -> active -> frozen countdown -> reveal
                            |                            |
                            +------ timeout ------------+
    reveal -> next crown offer / Coronation -> rematch

Store rooms/membership, games/rounds, board state, accepted commands, ordered events and score entries. Keep answers, suggestions, predictions and post-solve guesses in server-private stores; public round rows must not contain hidden columns. Record only needed matching evidence, not all keystrokes. Room/host/Monarch/house rights are checked on every read, command and subscription; room codes are invitations, not credentials.

Each command has an idempotency key. A database transaction locks the round, catches up due transitions, assigns an authoritative receipt sequence, validates and applies the command, updates the ledger and writes sanitised events atomically. Equal timestamps use the sequence. Retries return the original result. Define receipt at the authoritative transaction boundary; client timestamps do not win races. Test queueing under contention.

Realtime carries small private invalidations, not answers. Clients fetch scoped snapshots with version/event sequence and server time; gaps/reconnection trigger resync. Team channels require membership; rivals receive counts only, never private guesses, prefixes, totals or hidden completion points. Presence is advisory, not the authority for seats or scores.

Deadlines are database timestamps. Browser countdowns interpolate server time for display only. A shared server scheduler advances due selection, hint, countdown, reveal and cleanup transitions without a host tab. Guess handlers run the same catch-up function; they cannot resurrect expired rounds. Monarch earnings derive from timestamp intervals, not per-second score writes.

Reconnect credentials reclaim an existing seat; enforce one active writer per seat and reject stale commands. Host loss transfers management after a proposed grace period; Monarch loss does not halt a locked round. Retention/expiry must be agreed; device credential loss cannot promise accountless recovery across devices.

Future grace evidence gets a separate, private transient evidence interface: at most two checkpoints/second, server timestamps and prefix version, four-second eligibility, once/player/letter awards at 5, full rate only for fresh letters, no evidence/no grace. Never broadcast or log draft payloads; discard after use/expiry. Verify infrastructure logging, backups and deletion semantics before choosing its storage. Do not collect checkpoints in phase 1.

## Second-level timing: verification gate

Docs confirm Cloud supports pg_cron and SQL database-only subminute jobs, but do not guarantee one-second execution in this project. Standard Jobs/Workflows schedules are too coarse for this game; do not hold a server request open or use setTimeout as referee.

After approval, test the provisioned Cloud pg_cron version/permissions and a shared one-second database-only due-round sweep. Measure scheduled deadline versus actual committed transition over at least 1,000 transitions, idle and concurrent rooms, including bursts of ten guessers. Proposed gate: p95 within 1 second, maximum within 2 seconds under the agreed playtest load, zero early transitions, late guesses accepted or duplicate settlements. This is a release target, not a vendor guarantee.

Close every browser, then verify selection expiry, 45-second hint, final-letter hint, shortened countdown and reveal from database evidence and a returning guest. Force worker delay/retry, concurrent first solves, network loss and missed broadcasts; check deterministic catch-up and one scoring settlement. Log only IDs/timings, never secrets/drafts.

If the gate fails, stop before declaring multiplayer ready. Present measured results and a compatible external backend with a persistent timer worker or verified durable scheduler, including its costs, for separate approval. Minute polling is not an acceptable substitute. Keep the state machine/projection contracts portable; backend migration still requires deployment and security work.

## Phased roadmap and exit checks

1. Foundation and risk proof: guest sessions, dictionary rights, private projections, atomic commands, second-level scheduler, region choice. Exit only after timing and cross-room secrecy tests pass.
2. Core Royal Rotation: scope above. Test four and ten genuinely distinct guest sessions, QR/codes, full rotations, timeout/no solver, near-simultaneous solves, reconnect, host loss, hidden completion scores, spoiler blocking and mobile keyboards. Show evidence-based matching summaries; no personality inference.
3. Full Royal Rotation: voluntary computed/verified clues and capped fractional earnings; core Decrees with private draw-three/choose-up-to-two/one-active lifecycle, impossible-card replacement, duplicate-info protection and public progress; private Prophecy locking/reveal; draft grace evidence. Implement every core card in the brief, skipping unavailable metadata rather than inventing it. Test freezes, rates, stacking, privacy and idempotent awards.
4. Seize the Crown: first solver succeeds Monarch; defence retains crown, willing-player Abdication; configurable rounds/time/target and proposed three-reign cap. Test succession, cap and ending conditions.
5. Royal Oracle: automated word selection, five curated difficulty bands based on familiarity/frequency/spelling; licensed verified definitions/examples/pronunciation/origin, then personal Lexicon, optional Adaptive and cooperative ten-word challenge. No generative model per guess.
6. Rival Houses: balanced two-house assignment, same Oracle secret/clock, independent prefixes, private house feeds, shared frozen countdown, individual stats and one completion bonus per house to its first solver. Reveal both totals at end. Test attempted rival subscriptions and forged house commands; implement uneven-team scoring only after agreement.
7. Optional depth and release: approved first-only extras, unverified-clue voting, milestone Decrees, expanded honours, connection map, crests/banners/titles. Security, abuse, retention, load/cost review and real-device checks; publishing needs separate approval.

Add focused rule tests alongside implementation: prefix/length edge cases, scoring boundaries, cooldown, freezes, races, privacy, mode succession and deadlines. Test live distinct sessions as well as unit/database logic. Report actual results and limits at each milestone; nothing is tested yet.

## Services, licensing, cost and hosting constraints

- Lovable Cloud is proposed, not enabled. Database, realtime, compute/network and scheduled activity consume Run credits; frequent sweeps may keep the database active. Docs currently describe 20 monthly Cloud credits on Free/Pro/Business, then available general credits; no per-match cost can be promised. Measure idle and 4/10-player costs. Credit exhaustion can pause gameplay even while pages still serve.
- Lovable published-site hosting is documented as free with HTTPS; no latency/player-capacity guarantee. Hosting docs list 1,000 server requests/project/10 seconds on workspaces without a paid plan. A round timer must survive short-lived requests. Data region is locked after Cloud enablement: confirm Americas/Europe/Asia Pacific before provisioning.
- External Supabase is compatible but separately operated/billed; switching is not automatic. A persistent worker or durable scheduler would add external hosting/usage costs. None is selected or authorised.
- Word-list and dictionary content are release dependencies. Select a British-English validation source with verified redistribution rights and morphology; check definitions, frequency data and pronunciation licences separately. Phase 1 can use a small curated vocabulary with clear disclosure, but not claim comprehensive English validation. Do not scrape proprietary dictionaries. No paid dictionary API or AI call is planned.
- Generate QR locally and faces/crown/tiles in the interface; no QR hosting, avatar provider, voice/chat vendor or generated-media service needed. Audit library licences and any supplied branding ownership before release. No external analytics initially. Verify third-party data-handling claims from actual provider sources before adoption.

## Agreed rules versus unresolved decisions

Agreed: core-first scope, advanced mechanics retained, four modes, screenshot identity, brief precedence, server-only referee, private answers/team feeds, British English and approval before services/publishing.

Decisions before the relevant phase: Cloud region and operational budget; dictionary source/coverage; selection expiry/all-pass fallback (recommend a curated Oracle round if everyone passes); host-transfer/reconnect grace and retention (propose 30 seconds and 24-hour inactive-room expiry); precise shared-guess honours and cumulative-score ties; phrase punctuation/custom bypass; proposed first-solve extras and Prophecy reward; milestone Decree stacking/unverified-clue votes; Seize ending/cap; uneven-house scaling and individual-vs-house completion rules; long-term accountless Lexicon recovery. Keep optional switches off until agreed. No personality labels or guessed definitions.

Approval authorises implementation of phases 1–2 only, retaining later phases in the roadmap. It does not authorise paid integrations or publishing; obtain region confirmation before Cloud provisioning and return for approval if the timing proof requires another service.

Sources: uploaded brief and four screenshots; docs.lovable.dev/features/database, /features/jobs, /features/workflows, /features/cloud, /features/authentication, /features/hosting, /introduction/credits-and-usage, /introduction/out-of-credits, /integrations/supabase. Scheduler capability and guest auth remain verification gates, not confirmed runtime facts.
