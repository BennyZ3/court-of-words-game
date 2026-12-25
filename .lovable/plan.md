# Court of Words implementation plan

## Agreed scope

Core social loop first; retain all advanced mechanics in the architecture and roadmap. The uploaded brief overrides demo behaviour; all four screenshots establish the visual foundation. The project has no app source. No code or services have been started.

Priorities: server-authoritative timing, privacy, multiplayer synchronisation, mobile usability and established identity. British English; 4–10 guests; browser-based, in person or remote, without installation or visible account registration.

## Four strangers play Royal Rotation

1. Ava creates a court; Ben, Cara and Dev scan its QR, choose names/colours/geometric faces and become ready. Short code/link alternatives avoid requiring a camera. Ava is host, not automatically Monarch. One rotation offers each person the crown once; passing is allowed.
2. Ben accepts. In private 20-second selection he chooses CANDLE from three validated suggestions; rerolls/custom entry are available. Others never receive suggestions/answer. Ben cannot guess. The 90-second clock starts with C only, no length-revealing empty tiles.
3. Ava guesses CASTLE: CA, +10. Cara also guesses CASTLE against CA: accepted, no discovery points. This shared guess becomes social evidence, not a personality claim. Draft grace is deferred.
4. Dev guesses CANDY: CAND, +20. At 45 seconds elapsed, the server reveals length unless solution-giving. Compatible drafts survive updates; incompatible ones remain editable.
5. Ava guesses CANDLE at 50 seconds elapsed. Server announces Ava without the answer, freezes prefixes/hints/Monarch earnings and closes at 60 seconds elapsed. Cara solves 2 seconds later, Dev 5 seconds later. Further guesses/completion awards stay private. Ava can chat, not guess again; spoilers are blocked.
6. Reveal shows CANDLE: Ava 30 discovery +100 completion; Cara 80; Dev 20 discovery +60 completion; Ben 50 Monarch points. No 3+-letter bonus occurs here. Results say “Ava and Cara both guessed CASTLE”, with evidence. Next crown offer follows the rotation; after all four offers, Coronation shows cumulative standings, matching honours and host rematch.

Names/events are illustrative, never seeded players. Server receipt order, not handset clocks or animations, settles races.

## Smallest playable slice

- Private QR/link/code lobby, names/faces/colours, readiness, 4–10 capacity, rotation count, host transfer. Mid-round arrivals wait for a boundary.
- Royal Rotation crown offers/pass/Abdication, selection timeout, suggestions/rerolls/validated custom words, next round, Coronation and rematch.
- Server English validation: case-insensitive, minimum two letters, compounds/plurals, no game length cap. Proper nouns/brands/phrases/repeat secrets/spelling bypass off.
- Locked-prefix prefill; guesses must start with it. Reveal all consecutive matches, never isolated later letters. Exact equality alone solves. STARFISH may expose STAR for secret STAR before length reveal; afterwards reject that longer full match privately. Repeats allowed, no penalties, 1-second cooldown.
- 90-second play; length at 45 seconds elapsed, final letter at 10 seconds remaining unless known/solution-giving. Final-letter clue never extends prefix. First solve freezes discoveries/hints/Monarch earnings; close at min(original deadline, first solve +10 seconds). Further guesses private; solved players chat only.
- 10/new prefix letter; +10 for 3+ in one guess including first solve; completion 100 first, 80 within 3s, 60 through 6s, 40 later while open. Monarch 1/second until first solve/timeout, rounded down once. No farming/double awards; completion points cannot leak through live standings.
- Combined guess/chat feed, separate retained drafts, private feedback, text-only chat, server spoiler blocking, mute/report and host removal.
- Reconnect same seat/score; reveal/next role; evidence-based matching summaries.

Deferred explicitly: voluntary hints/paid rates, Decrees, Prophecies, grace evidence, proposed first-only extras, other modes, rich dictionary metadata and long-term Lexicon. No fake advanced controls or active Decree bar before implementation.

## Visual contract

Preserve dotted #111b1a background, #202c2b surfaces, #095844 emerald stage, #ffda5b gold, #83edc7 mint, #f3f6e9 text; crown beside italic Georgia title; cream dimensional tiles/offset shadows/yellow newest tile; colourful geometric faces and crisp outlines. Extend to lobby, selection, reconnect, results/errors. Persist light/dark preference, dark default.

Desktop: board above left Order of Succession/right feed. Mobile: expandable leader/own-rank strip and composer above keyboard. Test 320px, long words, ten names, safe areas/keyboard scrolling. Preserve focus, labelled icons, keyboard access, contrast, reduced motion and non-colour cues. No Solo Demo, pause, prototype restart or in-game mode selector; select modes in lobby.

Rival Houses: house badges/accents, own private board and rival-count panel; mobile own board/count strip/collapsible house standings. Never show both prefixes during play. Compare boards/totals only after reveal; brief privacy rules override demo shortcuts.

## Technical architecture

Proposed: TanStack Start plus Lovable Cloud database/private realtime. Scaffold after approval, then enable Cloud before persistent gameplay, after region confirmation. Verify guest identity: prefer supported anonymous sessions; otherwise prove opaque secure guest sessions with authenticated server endpoints/scoped snapshots. No visible registration; secrets never in browser storage. Built-in anonymous auth availability is unconfirmed for this new project.

Separate room lifecycle, round engine, word validation, scoring ledger, succession, hints/Decrees, predictions, match evidence and permission-scoped projections. Mode policies share the engine; Rival Houses has one round and two boards. Freeze a versioned ruleset at game start.

```text
lobby -> selection -> active -> frozen countdown -> reveal
                       +---------- timeout --------^
reveal -> next crown offer / Coronation -> rematch
```

Store rooms/membership, games/rounds/boards, commands, ordered events and score entries. Keep answers/suggestions/predictions/post-solve guesses server-private, not hidden columns on publicly readable rows. Check room/host/Monarch/house rights on every read/write/subscription; room codes are invitations, not credentials.

Each command has an idempotency key. Transaction locks round, catches up deadlines, assigns authoritative receipt sequence, validates/applies command and writes ledger/sanitised events atomically. Timestamp ties use sequence; retries return original result. Receipt means authoritative transaction boundary; client timestamps cannot win races. Test lock contention.

Realtime sends private invalidations, never answers. Fetch scoped snapshots with version/event sequence/server time; gaps/reconnection resync. House subscriptions require membership; rivals get counts only, not prefixes/guesses/hidden scores. Presence is advisory.

Database timestamps own deadlines. Browser clocks display them only. Shared server scheduler advances selection/hints/countdown/reveal/cleanup without a host tab. Commands use the same catch-up function; expired rounds cannot reopen. Monarch earnings derive from intervals, not per-second writes.

Reconnect credentials reclaim a seat; enforce one active writer/seat and reject stale commands. Host loss transfers management after agreed grace; a locked round continues if Monarch disconnects. Credential loss cannot guarantee accountless cross-device recovery.

Reserve private transient draft-evidence interface: max two checkpoints/second, server timestamps/prefix version, four-second grace, 5/independently matched letter once/player/letter; full rate only on fresh letters, no evidence/no grace. Never broadcast/log drafts; discard after use/expiry. Verify logging/backups/deletion semantics before storage choice. No phase-1 checkpoint collection.

## Second-level deadline verification gate

Cloud docs support pg_cron/SQL database-only subminute jobs, not guaranteed one-second execution here. Standard Jobs/Workflows schedules are too coarse. No open request or setTimeout as referee.

After approval, verify provisioned pg_cron version/permissions; test one shared one-second database-only due-round sweep. Measure deadline-to-commit across at least 1,000 transitions, idle/concurrent rooms and ten-guest bursts. Proposed playtest gate: p95 within 1 second, maximum within 2 seconds under agreed load; zero early transitions, accepted late guesses or duplicate settlements. Target, not vendor guarantee.

Close every browser; verify selection expiry, length/final-letter hints, shortened countdown and reveal through stored evidence/returning guest. Force worker delay/retry, concurrent solves, disconnections and missed broadcasts. Require deterministic catch-up/one settlement. Log IDs/timings, never secrets/drafts.

If it fails, stop before declaring multiplayer ready. Present measured results and compatible external backend with persistent worker or verified durable scheduler, including costs, for separate approval. Minute polling is not a substitute. Portable engine/projection contracts reduce rewriting; migration still needs deployment/security work.

## Phases and verification

1. Foundation/risk proof: guest sessions, word rights, private projections, atomic commands, scheduler, region. Exit after timing/cross-room secrecy tests pass.
2. Core Royal Rotation: scope above. Exercise QR/code, four and ten distinct guest sessions, full rotation, no-solver timeout, simultaneous solves, reconnect/host loss, hidden scores/spoilers and real mobile keyboards; matching summaries.
3. Full Royal Rotation: verified/computed voluntary hints and fractional rates (+0.25/second each, final letter +0.50, cap 2); Decrees private draw-three/choose-up-to-two/one-active, impossible replacements/duplicate-information protection/public progress; private Prophecies; draft grace. Include all core cards from brief; skip unavailable metadata, never invent it. Test freezes/privacy/rates/stacking/idempotence.
4. Seize the Crown: first solver succeeds; defence retains crown; willing-player Abdication; host rounds/time/target; proposed three-reign cap. Test succession/endings.
5. Royal Oracle: curated automated words; Familiar/Curious/Challenging/Obscure/Expert by familiarity/frequency/spelling; licensed verified definitions/examples/pronunciation/origin, then Lexicon, optional Adaptive/cooperative ten-word challenge. No generative model per guess.
6. Rival Houses: balanced two-house assignment, same secret/clock, separate prefixes/private feeds, shared frozen countdown, individual stats, one completion bonus per house to its first solver; both totals at reveal. Test rival subscriptions/forged house commands. Uneven-team scoring awaits agreement.
7. Optional depth/release: proposed first-only extras, unverified-clue voting, milestone Decrees, expanded honours, connection map/crests/banners/titles. Security/abuse/retention/load/cost review. Publishing separately approved.

Keep focused rule tests: prefix/length edges, scoring boundaries, cooldown, freezes, races, privacy, succession/deadlines. Live distinct sessions supplement unit/database tests. Report actual results/limits each milestone; nothing tested yet.

## Services, licensing, costs and hosting constraints

- Cloud proposed, not enabled. Database/realtime/compute/network/scheduling consume Run credits; frequent sweeps can keep it active. Docs currently describe 20 monthly Cloud credits on Free/Pro/Business, then available general credits. Measure idle/4/10-player costs; no per-match price promised. Exhausted credits can pause gameplay while pages serve.
- Published hosting documented as free with HTTPS, not game-latency guarantee. Docs list 1,000 server requests/project/10 seconds on workspaces without paid plan. Do not depend on long requests. Cloud region locks at provisioning: confirm Americas/Europe/Asia Pacific.
- External Supabase compatible, separately operated/billed; switching not automatic. Worker/durable scheduler adds hosting/usage costs; none selected/authorised.
- Verify British-English word-list redistribution/morphology rights; definitions/frequency/pronunciation licences separately. A small rights-cleared playtest vocabulary requires limited-coverage disclosure, not comprehensive-English claims. No proprietary scraping, paid dictionary API or AI calls planned.
- QR local; crown/faces/tiles drawn in interface. No QR host/avatar/voice/chat/media service needed. Audit library licences/branding ownership. No external analytics initially; verify provider data-handling claims before adoption.

## Unresolved choices, not agreed rules

Before relevant phase: region/budget; dictionary source/coverage; selection expiry/all-pass handling (recommend curated Oracle fallback); host/reconnect grace/retention (propose 30 seconds/24-hour inactive-room expiry); matching honours/score ties; phrase punctuation/custom bypass; first-solve extras/Prophecy reward; milestone Decree stacking/unverified votes; Seize ending/cap; uneven-house scaling/individual-versus-house completion rules; accountless Lexicon recovery. Optional switches remain off until agreed. Never infer personality or invent definitions.

Approval covers phases 1–2 only, retaining later roadmap. No paid integrations or publishing authorised. Confirm region before Cloud provisioning; seek approval for any timing fallback service.

Sources: uploaded brief/four screenshots; Lovable docs features/database, jobs, workflows, cloud, authentication, hosting; introduction/credits-and-usage, out-of-credits; integrations/supabase. Scheduler performance/guest auth remain verification gates.
