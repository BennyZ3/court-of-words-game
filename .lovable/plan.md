# Court of Words implementation plan

## Agreed scope

Core social loop first; retain all advanced mechanics in the architecture and roadmap. The uploaded brief overrides demo behaviour; all four screenshots establish the visual foundation. The project has no app source. No code or services started.

Priorities: server-authoritative timing, privacy, multiplayer synchronisation, mobile usability and established identity. British English; 4–10 guests; browser-based, in person or remote, without installation or visible account registration.

## Four strangers play Royal Rotation

Ava creates a private court; Ben, Cara and Dev scan its QR (code/link also available), choose faces/names and become ready. Ava is host, not automatically Monarch. One rotation offers all four the crown, with passes allowed.

Ben accepts and privately selects CANDLE within 20 seconds. Nobody else receives suggestions/answer; Ben cannot guess. A 90-second round starts with C only, no length clues.

Ava guesses CASTLE: CA, +10. Cara also guesses CASTLE against CA: accepted, zero discovery points. Dev guesses CANDY: CAND, +20. Compatible drafts survive updates. At 45 seconds elapsed, server reveals length unless solution-giving.

Ava solves at 50 seconds elapsed: announce her, not CANDLE; freeze prefixes/hints/Monarch earnings, close at 60 seconds elapsed. Cara solves 2 seconds later, Dev 5 seconds later; further guesses/completion points private. Ava chats, cannot guess again; spoilers blocked.

Reveal: Ava 30 discovery+100 completion, Cara 80, Dev 20+60, Ben 50 Monarch points. No 3+-letter bonus here. “Ava and Cara both guessed CASTLE” shows shared evidence, not personality inference. Continue crown offers; Coronation after rotation gives standings/honours/rematch. Names/events are illustrative, not fake seeded players; server receipt order settles races.

## Smallest playable slice

Private QR/link/code lobby, readiness, 4–10 seats, host transfer, rotation count, crown offers/pass/Abdication, 20-second private selection with validated suggestions/rerolls/custom words, next round, Coronation and rematch. Mid-round arrivals wait for a boundary.

Server English validation: case-insensitive, minimum two letters, compounds/plurals, no game length cap; proper nouns/brands/phrases/repeat secrets/bypass off. Locked-prefix prefill; consecutive matches only, exact equality alone solves. STARFISH may expose STAR for secret STAR before length reveal; afterwards privately reject that longer full match. Repeats allowed, no penalties, 1-second cooldown.

90-second play; length at 45 seconds elapsed/final letter at 10 seconds remaining unless known/solution-giving; final clue never extends prefix. First solve freezes discoveries/hints/Monarch earnings, closes at min(original deadline, first solve +10 seconds). Subsequent guesses private; solved players chat only.

10/new prefix letter, +10 for 3+ in one guess including first solve; completion 100 first/80 within 3s/60 through 6s/40 later while open; Monarch 1/second until first solve/timeout, rounded down once. No farming/double awards; completion points hidden from standings until reveal.

Combined guess/chat feed, separate retained drafts/private feedback, text-only chat, server spoiler blocking, mute/report/host removal; reconnect same seat/score; matching summaries with actual evidence.

Deferred: voluntary hints/paid rates, Decrees, Prophecies, grace evidence, first-only extras, other modes, rich dictionary metadata/long-term Lexicon. No fake controls or active Decree bar.

## Visual contract

Preserve screenshot identity across lobby/selection/game/reconnect/results/errors: dotted #111b1a, #202c2b surfaces, #095844 stage, #ffda5b gold, #83edc7 mint, #f3f6e9 text; crown/italic Georgia title, cream dimensional offset-shadow tiles/yellow newest tile and colourful geometric faces. Persist light/dark preference; dark default.

Desktop retains board/left Order of Succession/right combined feed. Mobile retains expandable leader/own-rank strip/composer above keyboard. Test 320px, long words, ten names, safe areas/keyboard; labelled icons, focus, contrast, keyboard access, reduced motion/non-colour cues. No Solo Demo, pause, prototype restart or in-game mode selector.

Rival Houses: house accents, own private board/rival-count panel; mobile count strip/collapsible house standings/private feed. Never show both prefixes during play; compare boards/totals after reveal only.

## Technical architecture

Proposed: TanStack Start plus Lovable Cloud database/private realtime. Scaffold after approval, then enable Cloud after region confirmation. Verify guest identity: supported anonymous sessions preferred; otherwise prove opaque secure sessions through authenticated server endpoints/scoped snapshots. No visible registration; secrets never in browser storage. Built-in anonymous auth is unconfirmed for this project.

Separate room lifecycle, round engine, validation, scoring ledger, succession, hints/Decrees, predictions, match evidence and permission-scoped projections. Mode policies share the engine; Rival Houses has one round/two boards. Freeze versioned rules at game start.

```text
lobby -> selection -> active -> frozen countdown -> reveal
                       +---------- timeout --------^
reveal -> next crown offer / Coronation -> rematch
```

Store rooms/membership, games/rounds/boards, commands/events/scores. Answers/suggestions/predictions/post-solve guesses stay server-private, not hidden columns on readable rows. Enforce room/host/Monarch/house rights on reads/writes/subscriptions; room codes are invitations, not credentials.

Idempotent command transaction locks round, catches up deadlines, assigns authoritative receipt sequence, validates/applies command and writes ledger/sanitised events atomically. Timestamp ties use sequence; retries return original result. Receipt is the authoritative transaction boundary; client timestamps cannot win. Test contention.

Private realtime invalidations trigger scoped snapshots with version/event sequence/server time; gaps/reconnection resync. House subscriptions require membership; rivals get counts only, never prefixes/guesses/hidden scores. Presence is advisory.

Database timestamps own deadlines; browser clocks display only. Shared server scheduler advances selection/hints/countdown/reveal/cleanup without host tab; commands use same catch-up function, cannot reopen expired rounds. Monarch earnings derive from intervals, not per-second writes.

Reconnect credentials reclaim seats; one writer/seat, stale commands rejected. Host transfers after agreed grace; locked round continues if Monarch disconnects. Credential loss cannot guarantee accountless cross-device recovery.

Reserve private transient draft evidence: max two checkpoints/second, server timestamps/prefix version, four-second grace, 5/independently matched letter once/player/letter; fresh letters full rate, no evidence/no grace. Never broadcast/log; discard after use/expiry. Verify logging/backups/deletion before storage choice. No phase-1 collection.

## Second-level deadline verification gate

Cloud docs support pg_cron/SQL database-only subminute jobs, not guaranteed one-second execution here. Standard Jobs/Workflows are too coarse; no open request or setTimeout as referee.

After approval, verify pg_cron version/permissions and test one shared one-second due-round sweep. Measure deadline-to-commit across 1,000+ transitions, idle/concurrent rooms and ten-guest bursts. Proposed playtest gate: p95 within 1 second/max 2 seconds under agreed load; zero early transitions, accepted late guesses or duplicate settlements. Target, not vendor guarantee.

Close every browser; verify selection expiry, automatic hints, shortened countdown/reveal through stored evidence/returning guest. Force worker delay/retry, simultaneous solves, disconnects/missed broadcasts; require deterministic catch-up/one settlement. Log IDs/timings, never secrets/drafts.

Failure blocks multiplayer readiness: present measurements and a compatible external backend with persistent worker/verified durable scheduler and costs for separate approval. Minute polling is not a substitute; portable contracts reduce rewriting, but migration still needs deployment/security work.

## Phases and verification

1. Foundation: guest sessions, word rights, private projections, atomic commands, scheduler/region. Exit after timing/cross-room secrecy proofs.
2. Core Royal Rotation: scope above; four/ten distinct guest sessions, QR/code, full rotation, no-solver timeout, simultaneous solves, reconnect/host loss, hidden scores/spoilers, mobile keyboards and matching summaries.
3. Full Royal Rotation: verified/computed voluntary hints, fractional rates (+0.25/second each, final +0.50, cap 2); all core Decrees from brief with private draw-three/choose-up-to-two/one-active, impossible replacements, duplicate-info protection/public progress; private Prophecies/draft grace. Skip unavailable metadata, never invent it. Test privacy/freezes/rates/stacking/idempotence.
4. Seize the Crown: first solver succeeds, defence retains, willing-player Abdication, host rounds/time/target, proposed three-reign cap. Test succession/endings.
5. Royal Oracle: curated automated words; five difficulty bands by familiarity/frequency/spelling; licensed verified definition/example/pronunciation/origin, then Lexicon/optional Adaptive/cooperative ten-word challenge. No generative model per guess.
6. Rival Houses: balanced two-house assignment, same secret/clock, separate prefixes/private feeds, shared frozen countdown, individual stats, one completion bonus/house to its first solver; both totals at reveal. Test rival subscriptions/forged house commands; uneven scoring awaits agreement.
7. Optional depth/release: first-only extras, unverified-clue votes, milestone Decrees, expanded honours, connection map/crests/banners/titles. Security/abuse/retention/load/cost review; publishing separately approved.

Keep focused tests for prefix/length edges, scoring boundaries, cooldown, freezes, races, privacy, succession/deadlines. Live distinct sessions supplement unit/database checks. Report results/limits each milestone; nothing tested yet.

## Services, licensing, costs and hosting constraints

- Cloud proposed, not enabled. Database/realtime/compute/network/scheduling consume Run credits; sweeps can keep it active. Docs describe 20 monthly Cloud credits on Free/Pro/Business, then available general credits. Measure idle/4/10-player costs; no per-match price promised. Exhaustion can pause gameplay while pages serve.
- Published hosting documented free/HTTPS, not latency guarantee. Docs list 1,000 server requests/project/10 seconds without paid plan. No long-request dependency. Cloud region locks at provisioning: confirm Americas/Europe/Asia Pacific.
- External Supabase compatible, separately operated/billed; switching not automatic. Worker/scheduler adds hosting/usage costs; none authorised.
- Verify British-English word redistribution/morphology rights; metadata licences separately. Rights-cleared small playtest vocabulary requires limited-coverage disclosure, not comprehensive-English claims. No proprietary scraping/paid dictionary API/AI calls.
- Local QR and drawn faces/crown/tiles: no QR host/avatar/voice/chat/media service. Audit library licences/branding ownership. No external analytics initially; verify provider data-handling claims before adoption.

## Unresolved choices, not agreed rules

Before relevant phase: region/budget; dictionary source/coverage; selection expiry/all-pass handling (recommend curated Oracle fallback); host/reconnect grace/retention (propose 30 seconds/24-hour inactive-room expiry); matching honours/score ties; phrase punctuation/custom bypass; first-solve extras/Prophecy reward; milestone Decree stacking/unverified votes; Seize ending/cap; uneven-house scaling/individual-versus-house completion rules; accountless Lexicon recovery. Optional switches remain off until agreed. Never infer personality or invent definitions.

Approval covers phases 1–2 only, retaining later roadmap. No paid integrations or publishing authorised. Confirm region before Cloud provisioning; seek approval for any timing fallback service.

Sources: uploaded brief/four screenshots; Lovable docs features/database, jobs, workflows, cloud, authentication, hosting; introduction/credits-and-usage, out-of-credits; integrations/supabase. Scheduler performance/guest auth remain verification gates.
