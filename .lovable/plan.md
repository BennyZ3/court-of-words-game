# Court of Words implementation plan

## Agreed scope

Core first; retain advanced mechanics. Uploaded brief overrides demo; four screenshots define identity. No code/services yet; plan confirmation does not start implementation. Prioritise timing/privacy/sync/mobile usability. British English; 4–10 browser guests, no install/visible registration.

## Four strangers play Royal Rotation

Ava hosts; Ben, Cara and Dev scan her QR (code/link available), choose faces/names and ready up. Host and Monarch are separate roles but may be the same person. Rotation offers all four the crown; passes allowed.

Ben privately selects CANDLE within 20s; no other client gets suggestions/answer. He cannot guess. Round starts at 90s with C, no length clues.

Ava guesses CASTLE: CA/+10; Cara repeats against CA: accepted/+0. Dev guesses CANDY: CAND/+20. Keep compatible drafts. At 45s elapsed reveal length unless solution-giving.

Ava solves at 50s: announce her, not answer; freeze prefixes/hints/Monarch earnings AND all public scores/standings, including her winning discoveries; close at 60s. Cara solves +2s, Dev +5s; guesses/completion private. Ava chats only; spoilers blocked.

Reveal: Ava 30 discovery+100 completion, Cara 80, Dev 20+60, Ben 50 Monarch points. No 3+-letter bonus here. “Ava and Cara both guessed CASTLE” shows shared evidence, not personality inference. Continue crown offers; Coronation after rotation gives standings/honours/rematch. Illustrative names; server order settles races.

## Smallest playable slice

QR/link/code lobby, 4–10 ready guests, host transfer/rotation count; crown offers/pass/Abdication, 20-second private suggestions/rerolls/validated custom selection; next round, Coronation/rematch. Mid-round arrivals wait for a boundary.

Separate curated suggested-secret pool from broad licensed English guess validation; accept British/American spelling, British interface. Definitions/metadata/custom words separate. Validation: case-insensitive, minimum two letters, compounds/plurals, no length cap; proper nouns/brands/phrases/repeat secrets/bypass off. Locked-prefix guesses, consecutive matches only, exact equality solves; before length reveal STARFISH can expose STAR for secret STAR, afterwards privately reject that longer full match. Repeats/no penalties/1-second cooldown.

90-second rounds, length at 45 seconds elapsed/final letter at 10 seconds remaining unless known/solution-giving; final clue never extends prefix. First solve freezes discoveries/hints/Monarch earnings, ends at min(original deadline, first solve+10s). Further guesses private; solved players chat only.

10/new prefix letter, +10 for 3+ in one guess including solve; completion 100/80 within 3s/60 through 6s/40 later; Monarch 1/second until first solve/timeout, rounded down once. No farming/double awards; ALL public score/leaderboard changes freeze at first solve, including winning discoveries; pending points publish together at settlement.

Combined guess/chat, retained separate drafts/private feedback, spoiler blocking, text-only chat/mute/report/removal, reconnect same seat/score, shared-guess summaries, not independent thought until evidence exists. Prevent answer leaks via chat, notifications, score deltas or other UI.

Include simple voluntary length reveal (no rate bonus yet) and optional private first-solver prediction (+15 at settlement). Defer other hints/paid rates, Decrees, advanced Prophecies, grace/first-only extras, other modes/rich metadata/Lexicon. No fake controls.

## Visual contract

Preserve dotted #111b1a, #202c2b surfaces, #095844 stage, #ffda5b gold, #83edc7 mint/#f3f6e9 text; crown/italic Georgia title, cream offset-shadow tiles/yellow newest, geometric faces across all screens. Persist light/dark, dark default.

Desktop board/left standings/right combined feed; mobile expandable leader/own-rank strip/composer above keyboard. Test 320px/long words/ten names/keyboard; labels/focus/contrast/keyboard access/reduced motion/non-colour cues. No Solo Demo/pause/restart/in-game mode selector.

Houses: house accents, own board/private feed/rival count, collapsible mobile house standings. Both prefixes/totals only after reveal.

## Technical architecture

TanStack Start plus Lovable Cloud database/private realtime proposed. Scaffold after approval; confirm region before Cloud. Verify guest auth: anonymous sessions preferred if supported; otherwise prove secure opaque sessions through authenticated server endpoints/scoped snapshots. No visible registration/browser-stored secrets. 

Separate lifecycle, round engine, validation, scoring ledger, succession, hints/Decrees, predictions, matching and scoped projections. Shared mode policies/versioned rules; Houses one round/two boards.

```text
lobby -> selection -> active -> frozen countdown -> reveal
                       +---------- timeout --------^
reveal -> next crown offer / Coronation -> rematch
```

Store rooms/members/games/rounds/boards/commands/events/scores. Answers/suggestions/predictions/post-solve guesses server-private, not columns on readable rows. Enforce room/host/Monarch/house rights on reads/writes/subscriptions; code is invitation, not credential.

Idempotent transaction locks round/catches up deadlines/assigns receipt sequence/validates/applies command/writes ledger and sanitised events atomically. Ties use sequence; retries return original result. Receipt is transaction boundary, not client time; test contention.

Private invalidations fetch scoped snapshots/version/server time; gaps/reconnect resync. House membership gates feeds; rivals get counts only. Presence advisory. Database deadlines/browser display; shared scheduler and command catch-up advance without host tab. Earnings use intervals.

Reconnect retains seats/scores for the entire match; one writer/seat/stale-command rejection, host transfer after 30s. Locked round survives Monarch loss; device-credential loss cannot promise cross-device recovery.

Future private draft evidence: max 2 checkpoints/s, server time/prefix version, 4s grace, 5/independent letter once/player/letter; fresh full rate, no evidence/no grace. Never broadcast/log; discard after use/expiry. Verify logging/backups/deletion. No phase-1 collection.

## Second-level deadline verification gate

Cloud docs support pg_cron/SQL database-only subminute jobs, not guaranteed one-second execution here. Standard Jobs/Workflows are too coarse; no open request or setTimeout as referee.

Verify pg_cron version/permissions; test shared one-second sweep over representative transitions, idle/concurrent rooms/ten-guest bursts; measure deadline-to-commit. Proposed playtest gate: p95 within 1 second/max 2 seconds under agreed load; zero early transitions, accepted late guesses or duplicate settlements. Target, not vendor guarantee.

Close all browsers; verify selection/hints/countdown/reveal in stored evidence/returning guest. Force delays/retries/races/disconnects/missed broadcasts; require deterministic catch-up/one settlement. Log IDs/times, not secrets/drafts.

Failure blocks readiness: present measurements/compatible external worker or durable scheduler/costs for approval. Minute polling is not a substitute; portable contracts reduce rewriting, migration still needs security/deployment work.

## Phases and verification

- 1A Feasibility/architecture: desktop/mobile contracts, broad dictionary licence, guest/privacy/timer design; representative timing/concurrency/recovery/security tests once separately approved Cloud exists. Document-only investigation first; actual runtime proof blocked by service approval.
- 1B Interactive sample-data visuals: lobby, private selection/Monarch controls, game/chat/standings, reconnect/results, house-board preview; clearly labelled preview only, no production demo controls. Use screenshots throughout. STOP for visual approval before remaining multiplayer work. Sample answers allowed only in isolated preview, never live-room payloads.
- 1C Lobby/guest/multiplayer: QR/codes, readiness/roles/recovery, scoped realtime/atomic commands/scheduler; representative distinct-session tests.
- 2 Complete core Royal Rotation above, four/ten distinct guests; rotations/no-solver/races/host loss/frozen scores/spoilers/mobile keyboards/shared-guess summaries.

Later roadmap retained:

3. Full Rotation: verified/computed hints, fractional rates (+0.25/s each, final +0.50, cap 2); all core Decrees, private draw-three/choose-up-to-two/one-active, impossible replacements/duplicate-info protection/public progress; private Prophecies/draft grace. Skip unavailable metadata. Test freezes/privacy/rates/stacking/idempotence.
4. Seize: solver succeeds, defence retains, willing-player Abdication, rounds/time/target, default configurable three-reign cap; test succession/endings.
5. Oracle: curated five difficulty bands by familiarity/frequency/spelling; licensed verified definition/example/pronunciation/origin; device-local Lexicon/optional Adaptive/cooperative ten words. No generative model per guess.
6. Houses: balanced two houses, same secret/clock, separate prefixes/private feeds/shared countdown, individual stats, one completion bonus/house to first solver; totals at reveal. Test forged membership/subscriptions; normalised uneven-team discovery scoring confirmed; formula awaits agreement.
7. Optional: first-only extras, unverified votes, milestone Decrees, honours/map/crests/banners/titles. Security/abuse/retention/load/cost review; publishing separately approved.

Keep rule tests for prefix/length/scoring/cooldown/freezes/races/privacy/succession/deadlines. Exercise live distinct sessions; report results/limits. Nothing tested yet. Representative privacy, receipt-race, no-host deadlines and recovery proofs gate first private playtest; extensive 1,000+ transitions and five/ten-room load tests gate release, not phase 1B. Security/deadline enforcement never waived.

## Idle efficiency, services and cost estimates

Propose one shared scheduler armed atomically when the first timed game starts, disarmed when the last finishes under the same lifecycle lock; no per-room timers. Test concurrent start/stop, crash recovery, pending deadlines and restart after idle. Schedule-control permissions/atomicity are unverified. Never disarm merely because guests disconnect. If unsupported, report alternatives/costs before choosing infrastructure. 24h room expiry needs on-access enforcement plus separately agreed low-frequency cleanup; this activity may delay automatic idle pause. Less polling is not proven lower instance-hours.

Hypothetical 30-minute window/room: nine guessers at six guesses/minute =1,620 submissions, plus 60 chats/120 system events; conservatively 1,800 broadcast events ×10 recipients=18,000 deliveries, 20,000 server requests, 2KB per delivered snapshot≈0.036GB, ten initial pageviews. No draft checkpoints/AI. Five/ten-room estimates assume all run 30 minutes/day for a 30-day month; longer duration scales event costs. One shared active sweep≈1,800 starts/window for any room count, not multiplied by rooms.

Current tool quotes, before coverage: realtime 0.0000125 credits/message; worker requests 0.0000015/request; egress 0.45/GB; pageviews 0.00152/view. Conditional usage≈0.2864 credits/room/window (0.225+0.03+0.0162+0.0152). Actual fanout, billing meter, snapshots, retries and presence unmeasured; not an all-in bill.

| Scenario | Modelled variable credits/window | Per 30 days | Scheduler starts/window |
|---|---:|---:|---:|
| No active players | 0 gameplay traffic assumed | 0 gameplay traffic only | 0 if disarming verified |
| One 10-player room, 30min/day | 0.2864 | 8.592 | 1,800 |
| Five concurrent 10-player rooms | 1.432 | 42.96 | 1,800 shared |
| Ten concurrent 10-player rooms | 2.864 | 85.92 | 1,800 shared |

Compute/storage ADD to every row. Pico quote: 0.0774192 credits/instance-hour, 55.741824/720-hour month; Micro 74.304/continuous month. Size suitability unverified. Purely hypothetical 15 billed hours/month on Pico=1.161288, NOT a forecast: stopping scheduler does not pause billing, daily games may keep backend active continuously. Database allocation 0.00085616 credits/GB-hour≈0.6164352/GB-month; actual allocated size unknown. Idle compute, storage, maintenance, auth/presence, server meter mapping and measured bytes make reliable all-in totals unavailable. Recorded lookup gives no gameplay runtime baseline; actual deductions/cash unknown.

Cloud/worker usage consumes credits even without a top-up; docs' monthly grant is not proof of available coverage. Exhaustion can pause gameplay. Do not enable Cloud, alter spending limits, buy/enable top-ups, resize, connect infrastructure or publish without approval. Published hosting documented free/HTTPS, not guaranteed latency; region locks at provision, server-request limits apply. No QR/avatar/voice/chat/AI vendor; verify dictionary/metadata/library licences. External Supabase/worker/durable scheduler separately operated/billed; switching not automatic.

## Confirmed rules and remaining blockers

Confirmed: all-pass temporary Oracle; selection expiry randomly picks a suggested word; host/Monarch can coincide; 30s host grace; seats/scores kept entire match; 24h inactive expiry; shared victory on ties; host spelling bypass default off; Prophecy +15; configurable three-reign default; local Lexicon; normalised uneven-house discoveries; written clue moderation initially social feedback; first-only bonuses deferred. Social feedback does not replace server answer-spoiler blocking.

Remaining technical blockers: guest auth/access proof, second-level scheduling and idle disarm/restart, broad dictionary licence/coverage, measured costs/capacity; cannot verify Cloud runtime before permission. User decisions later: region/credit budget and explicit Cloud permission; normalisation formula (recommend discovery×smaller-house-size/own-house-size, unscaled house completion); phrase matching/milestone stacking/vote details. Core written clues deferred; simple length/prediction recommended, no full bonuses.

Confirm revised plan only; WAIT for next implementation prompt. Visual approval gates 1C/2. Cloud/external services/spending/publishing require separate explicit approval; do not treat plan confirmation as that permission.

Sources: uploaded brief/screenshots/refinements; Lovable Cloud/Database/Jobs/Workflows/Auth/Hosting/Credits docs; read-only cost tool quotes 25 December 2026. Estimates are conditional, not measured bills.
