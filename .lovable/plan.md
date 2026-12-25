# Court of Words implementation plan

## Scope and agreed foundations

Build the Core social loop first, retaining advanced mechanics in the architecture and roadmap. The uploaded Court-of-Words.md overrides demo behaviour; all four screenshots establish the visual foundation. The project has no app source. No code, services or publishing have been started.

Priorities: authoritative timing, privacy, multiplayer synchronisation, mobile usability and the established identity. British English; 4–10 guests; browser-based, in person or remote; no install or visible account registration.

## Four strangers finish a round

1. Ava creates a private court; Ben, Cara and Dev scan its QR, choose names/colours/geometric faces and become ready. Code/link alternatives avoid requiring a camera. Ava is host, not automatically Monarch. One rotation offers each person the crown once; passing is allowed.
2. Ben accepts. During private 20-second selection he chooses CANDLE from three validated suggestions; rerolls/custom entry are available. Others never receive the suggestions/answer. Ben cannot guess. The 90-second clock starts; only C appears, without empty tiles revealing length.
3. Ava guesses CASTLE, exposing CA for 10 discovery points. Cara also guesses CASTLE against CA: accepted, zero discovery points. Their shared guess is evidence of a connection, not a personality claim. Draft grace is deferred.
4. Dev guesses CANDY, exposing CAND for 20 points. At 45 seconds elapsed, the server reveals length unless solution-giving. Compatible composer drafts survive prefix updates; incompatible drafts remain editable.
5. Ava guesses CANDLE at 50 seconds elapsed. The server announces Ava without the answer, freezes prefixes/hints/Monarch earnings and shortens the deadline to 60 seconds elapsed. Cara solves 2 seconds later, Dev 5 seconds later. All further guesses and completion awards stay private until reveal. Ava may chat, not guess again; answer spoilers are blocked.
6. At reveal: CANDLE; Ava 10+20 discovery and 100 completion; Cara 80 completion; Dev 20 discovery and 60 completion; Ben 50 Monarch points. No 3+-letter bonus occurs here. Results say “Ava and Cara both guessed CASTLE”, with evidence. Next crown offer follows the rotation; after four offers, Coronation shows cumulative standings, shared-guess honours and a host rematch.

These names/events are illustrative, never seeded fake players. Server receipt order, not animation timing or handset clocks, settles races.

## Smallest playable slice

- QR/link/code private lobby, names/faces/colours, readiness, 4–10 capacity, rotation settings, host transfer. Mid-round arrivals wait for a round boundary.
- Royal Rotation only: crown offers, pass/Abdication, private selection, validated suggestions/rerolls/custom words, selection timeout, next round and rematch.
- Server English validation: case-insensitive, minimum two letters, compounds/plurals, no game length cap. Proper nouns, brands, phrases, repeated secrets and spelling bypass off.
- Locked-prefix prefill; guesses must start with it. Reveal all consecutive matching letters, never isolated later matches. Exact equality alone solves. STARFISH may expose STAR for secret STAR before length reveal; afterwards reject that longer full match privately. Repeats allowed, no penalties, 1-second cooldown.
- 90-second rounds; automatic length at 45 seconds elapsed and final letter at 10 seconds remaining, unless known or solution-giving. Final-letter clues never extend prefix. First solve freezes discoveries/hints/Monarch earnings; close at min(original deadline, first solve +10 seconds). Subsequent guesses private; solved players chat only.
- Scoring: 10/new prefix letter; +10 for 3+ in one guess including first solve; completion 100 first, 80 within 3s, 60 through 6s, 40 later while open; Monarch 1/second until first solve/timeout, rounded down once. No farming/double awards. Hidden completion scores must not leak through standings.
- Combined guess/chat feed, separate retained drafts, private feedback, text-only chat, server spoiler blocking, mute/report and host removal.
- Reconnect same seat/score; reveal, Coronation, shared-guess evidence and rematch.

Explicitly deferred: voluntary hints/paid rates, Decrees, Prophecies, grace evidence, proposed first-only extras, other modes, rich dictionary metadata and long-term Lexicon. Do not show fake advanced controls or an active Decree bar before implementation.

## Visual foundation

Preserve dotted #111b1a background, #202c2b surfaces, #095844 emerald stage, #ffda5b gold, #83edc7 mint, #f3f6e9 text; crown beside italic Georgia title; cream dimensional tiles with offset shadows, yellow newest tile; colourful geometric faces and crisp outlines. Apply this identity to lobby, selection, reconnect, results and errors. Dark default with persisted light/dark preference.

Desktop: board above left Order of Succession/right combined feed. Mobile: leader/own-rank expandable strip, feed and pinned composer above keyboard. Test 320px, long words, ten names, safe areas and keyboard scrolling. Label icons, preserve focus, keyboard access, contrast, reduced motion and non-colour cues. No Solo Demo, pause, prototype restart or in-game mode selector; mode selection belongs in lobby.

Rival Houses: distinct house badges/accents; own private board plus rival discovered-count panel on desktop, own board/count strip/collapsible house standings on mobile. Never show both actual prefixes during play. Compare both boards/totals only at reveal. These privacy rules override demo shortcuts.

## Technical architecture

Proposed: TanStack Start web app plus Lovable Cloud database/private realtime. Scaffold after approval; enable Cloud before persistent gameplay, after region confirmation. Verify guest identity support: prefer supported anonymous sessions; otherwise prove opaque secure guest sessions through authenticated server endpoints and scoped snapshots. No visible registration; no secret in browser storage. Do not assume built-in anonymous auth is available on this new project.

Separate room lifecycle, round state machine, word validation, scoring ledger, succession, hints/Decrees, predictions, match evidence and access-controlled projections. Mode policies share the engine; Rival Houses has one round with separate house boards. Version the ruleset when a game starts.

```text
lobby -> selection -> active -> frozen countdown -> reveal
                       |                            |
                       +---------- timeout --------+
reveal -> next crown offer / Coronation -> rematch
```

Store rooms/membership, games/rounds, board state, commands, ordered events and score entries. Answers, suggestions, predictions and post-solve guesses stay server-private, never hidden columns on publicly readable rows. Enforce room/host/Monarch/house rights on every read, write and subscription. Codes are invitations, not credentials.

Commands carry idempotency keys. A transaction locks the round, catches up due transitions, assigns authoritative receipt sequence, validates/applies the command, updates the ledger and writes sanitised events atomically. Equal timestamps use sequence; retries return the original result. Define receipt at the authoritative transaction boundary; client timestamps cannot win races. Test queueing under contention.

Realtime sends private invalidations, never secrets. Fetch scoped snapshots with version/event sequence/server time; gaps/reconnection trigger resync. House subscriptions require membership. Rivals receive counts only, never guesses, prefixes, hidden totals or completion points. Presence is advisory.

Database timestamps own deadlines; browser clocks only display them. A shared server scheduler advances selection, hints, shortened countdown, reveal and cleanup without a host tab. Commands run the same catch-up function and cannot resurrect expired rounds. Compute Monarch earnings from intervals, not per-second score writes.

Reconnect credentials reclaim an existing seat. Enforce one active writer/seat and reject stale commands; host loss transfers management after an agreed grace period. A locked round continues if Monarch disconnects. Credential loss cannot guarantee accountless cross-device recovery.

Reserve a private transient draft-evidence interface for phase 3: max two checkpoints/second, server timestamps/prefix version, four-second eligibility, 5/independently matched letter once/player/letter, full rate only on fresh letters; no evidence/no grace. Never broadcast/log drafts; discard after use/expiry. Verify logging, backups and deletion semantics before selecting storage. Collect no checkpoints in phase 1.

## Second-level deadline verification gate

Cloud docs support pg_cron and SQL database-only subminute jobs, but do not guarantee one-second execution in this project. Standard Jobs/Workflows schedules are too coarse. Do not hold requests open or use browser/server setTimeout as referee.

After approval, verify provisioned pg_cron version/permissions and test a shared one-second database-only due-round sweep. Measure deadline versus committed transition over at least 1,000 transitions, idle and concurrent rooms, including ten-guest bursts. Proposed playtest gate: p95 within 1 second, maximum within 2 seconds under agreed load; zero early transitions, accepted late guesses or duplicate settlements. This is a target, not a vendor guarantee.

Close every browser; verify selection expiry, 45-second hint, final-letter hint, shortened countdown and reveal through stored evidence and a returning guest. Force worker delay/retry, concurrent solves, disconnections and missed broadcasts. Require deterministic catch-up/one settlement. Log IDs/timings, never secrets/drafts.

If the gate fails, stop before claiming multiplayer ready. Present measurements and a compatible external backend with persistent timer worker or verified durable scheduler, including costs, for separate approval. Minute polling is not an acceptable substitute. Portable state/projection contracts reduce rewriting, but migration still needs deployment/security work.

## Phased roadmap and exit checks

1. Foundation/risk proof: guest sessions, word-source rights, private projections, atomic commands, scheduler, region. Exit after timing and cross-room secrecy tests pass.
2. Core Royal Rotation: scope above. Exercise QR/code, four and ten distinct guest sessions, full rotations, no-solver timeout, simultaneous solves, reconnect/host loss, hidden completion scores, spoiler blocking and real mobile keyboards. Show evidence-based matching summaries.
3. Full Royal Rotation: computed/verified voluntary hints; fractional rates +0.25/second per eligible hint, final letter +0.50, cap 2; core Decrees with private draw-three/choose-up-to-two/one-active, impossible-card replacement, duplicate-information protection and public condition/progress/reward; private Prophecies; draft grace. Include every core card in the brief, skipping unavailable metadata rather than inventing it. Test freezes, rates, privacy and stacking/awards.
4. Seize the Crown: first solver succeeds Monarch; defence retains crown; Abdication to willing player; configurable rounds/time/target and proposed three-reign cap. Test succession and endings.
5. Royal Oracle: automated curated words; Familiar/Curious/Challenging/Obscure/Expert by familiarity/frequency/spelling; licensed verified definition/example/pronunciation/origin, then Royal Lexicon, optional Adaptive and cooperative ten-word challenge. No generative model per guess.
6. Rival Houses: balanced two-house assignment, same Oracle answer/clock, independent prefixes/private feeds, shared frozen countdown, individual stats, one completion bonus per house to its first solver. Reveal both totals at end. Test forged house commands and rival subscriptions. Uneven-team scaling requires agreement first.
7. Optional depth/release: approved first-only extras, unverified-clue voting, milestone Decrees, expanded honours, connection map, crests/banners/titles. Security/abuse/retention/load/cost review and real-device checks; publishing requires separate approval.

Keep focused rule tests for prefix/length edges, scoring boundaries, cooldown, freezes, receipt races, privacy, succession and deadlines. Live distinct sessions supplement unit/database checks. Report actual results/limits each milestone; nothing is tested yet.

## Services, licensing, cost and hosting constraints

- Lovable Cloud proposed, not enabled. Database/realtime/compute/network/scheduling consume Run credits; frequent sweeps can keep it active. Docs currently describe 20 monthly Cloud credits on Free/Pro/Business, then available general credits. No per-match price promised: measure idle and 4/10-player costs. Exhausted credits can pause gameplay while pages still serve.
- Published hosting is documented as free with HTTPS, not a game-latency guarantee. Docs list 1,000 server requests/project/10 seconds on workspaces without a paid plan. Do not rely on long-running requests. Cloud data region locks at provisioning: confirm Americas/Europe/Asia Pacific first.
- External Supabase is compatible, separately operated/billed; switching is not automatic. A persistent worker/durable scheduler adds hosting/usage costs. None selected or authorised.
- Verify British-English word-list redistribution/morphology rights; definitions/frequency/pronunciation licences separately. A small rights-cleared curated vocabulary may serve the first playtest, with limited coverage disclosed, never claimed as comprehensive English. No proprietary scraping, paid dictionary API or AI call planned.
- QR generated locally; crown/faces/tiles drawn in the interface. No QR host, avatar, voice/chat vendor or generated media service. Audit library licences/branding ownership before release. No external analytics initially; verify provider data-handling claims before adoption.

## Unresolved decisions, separate from agreed rules

Before their phase: Cloud region/budget; dictionary source/coverage; selection expiry/all-pass handling (recommend curated Oracle fallback); host/reconnect grace and retention (propose 30 seconds/24-hour inactive-room expiry); precise matching honours and cumulative-score ties; phrase punctuation/custom bypass; proposed first-solve extras/Prophecy reward; milestone Decree stacking/unverified-clue voting; Seize ending/cap; uneven-house scaling and individual-versus-house completion rules; long-term accountless Lexicon recovery. Optional switches stay off until agreed. Never infer personality or invent definitions.

Approval authorises phases 1–2 only, retaining later phases in the roadmap. It does not authorise paid integrations or publishing. Obtain region confirmation before Cloud provisioning; seek separate approval for any timing fallback service.

Sources: uploaded brief/four screenshots; Lovable docs: features/database, jobs, workflows, cloud, authentication, hosting; introduction/credits-and-usage, out-of-credits; integrations/supabase. Exact scheduler performance/guest auth remain verification gates, not established runtime facts.
