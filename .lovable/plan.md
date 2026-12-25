# Court of Words implementation plan

## Agreed scope

Core first; retain advanced mechanics. Uploaded brief overrides demo; four screenshots define identity. No code/services yet; plan confirmation does not start implementation. Prioritise timing/privacy/sync/mobile usability. British English; 4–10 browser guests, no install/visible registration.

## Four strangers play Royal Rotation

Ava hosts; Ben, Cara and Dev scan her QR (code/link available), choose faces/names and ready up. Host and Monarch are separate roles but may be the same person. Rotation offers all four the crown; passes allowed.

Ben privately selects CANDLE within 20s; no other client gets suggestions/answer. He cannot guess. Round starts at 90s with C, no length clues.

Ava guesses CASTLE: CA/+10; Cara repeats against CA: accepted/+0. Dev guesses CANDY: CAND/+20. Keep compatible drafts. At 45s elapsed reveal length unless solution-giving.

Ava solves at 50s: announce her, not answer; freeze prefixes/hints/Monarch earnings AND all public scores/standings, including her winning discoveries; close at 60s. Cara solves +2s, Dev +5s; guesses/completion private. Ava chats only; spoilers blocked.

Reveal: Ava 30 discovery+100 completion, Cara 80, Dev 20+60, Ben 50 Monarch points. No 3+-letter bonus here. “Ava and Cara both guessed CASTLE” shows shared evidence, not personality inference. Continue crown offers; Coronation after rotation gives standings/honours/rematch. Illustrative names; server order settles races.

## Core slice and visual contract

QR/link/code lobby/4–10 ready guests/rotations; pass/Abdication, private 20s selection, validated suggestions/rerolls/custom words. Mid-round arrivals wait; next round/Coronation/rematch.

Curated secret pool separate from broad licensed British/American guess dictionary; British interface. Metadata/definitions/custom room words separate. Case-insensitive, minimum two letters, compounds/plurals/no cap; proper nouns/brands/phrases/repeats of secrets off, host spelling bypass off. Prefix guesses/consecutive matches/exact solves; STARFISH may expose STAR for secret STAR before length reveal, afterwards longer full match privately rejected. Repeated guesses/no penalties/1s cooldown.

90s play; length at 45s elapsed/final letter at 10s remaining unless known/solution-giving; final clue never extends prefix. First solve freezes prefixes/hints/earnings AND every public score/rank change including winning discoveries; pending points publish together at settlement. End min(original deadline, first solve+10s). Later guesses private; solved players chat only. Block indirect leaks in scores/chat/notifications.

10/new prefix letter, +10 for 3+ in one guess including solve; completion 100/80 within 3s/60 through 6s/40 later; Monarch 1/s until first solve/timeout, rounded down once; no farming/double awards. Include unpaid voluntary length reveal and optional private first-solver prediction/+15 at settlement; full bonuses/Decrees/advanced Prophecies/grace deferred.

Combined guess/chat, separate retained drafts/private feedback, text-only chat/mute/report/removal, same-seat recovery, shared-guess summaries—not independent thought until evidence exists.

Screenshots across all screens: dotted #111b1a/#202c2b surfaces/#095844 stage/#ffda5b gold/#83edc7 mint/#f3f6e9 text; crown/italic Georgia title/cream offset-shadow tiles/yellow newest/geometric faces. Dark default/optional persisted light. Desktop board/left standings/right feed; mobile expandable leader-own-rank/composer above keyboard. Test 320px/long words/ten names/keyboard/focus/contrast/labels/reduced motion. No Solo Demo/pause/restart/in-game mode selector. Houses own private board/feed/rival count; both boards/totals only at reveal.

## Technical architecture

TanStack Start/Lovable Cloud proposed; no provisioning authorised. Verify anonymous guest auth or prove secure opaque sessions/server-scoped snapshots without visible registration. Never expose secrets in browser storage, initial payloads or logs.

Modular lifecycle/round engine/validation/scoring ledger/succession/Decrees/predictions/matching/projections; shared mode policies/versioned rules, Houses one round/two boards. Store room membership/round boards/commands/events/scores; answers/suggestions/predictions/post-solve guesses server-private. Enforce room/role/house rights on reads/writes/subscriptions; room code is invitation, not credential.

```text
lobby -> selection -> active -> frozen countdown -> reveal
                       +---------- timeout --------^
reveal -> next crown offer / Coronation -> rematch
```

Idempotent transaction locks round/catches up deadlines/assigns receipt sequence/validates/applies command/writes ledger and sanitised events. Ties use sequence; retries return original result. Receipt at authoritative transaction boundary, never client time; test contention.

Private invalidations fetch scoped snapshots/version/server time; missed events/reconnect resync. House membership gates feed; rivals get counts only. Presence advisory. Database owns deadlines, browser displays; scheduler/commands share catch-up. Earnings derive from intervals. Winning guess updates private ledger but public scores/standings freeze until settlement.

Seats/scores survive entire match; one writer/seat, stale-command rejection, host transfer 30s. Locked rounds survive Monarch loss; credential loss cannot promise cross-device recovery.

Future private draft evidence: max 2 checkpoints/s, server time/prefix version, 4s grace, 5/independent letter once/player/letter; fresh full rate/no evidence no grace. Never broadcast/log; discard after use/expiry, verify backups/deletion. No initial collection.

## Timing verification

Cloud supports pg_cron/subminute SQL, not guaranteed 1s here; standard Jobs/Workflows too coarse. No open request/setTimeout referee. After explicit setup approval verify version/permissions and representative shared 1s sweep. Proposed target p95≤1s/max≤2s deadline-to-commit under agreed load, zero early transitions/accepted late guesses/double settlement; not vendor guarantee.

Close all browsers: verify selection/hints/countdown/reveal via stored evidence/returning guest. Test delays/retries/races/disconnects/missed events; deterministic catch-up/one settlement. Log IDs/times, no secrets/drafts. Failure blocks ready multiplayer; offer measured external-worker/scheduler alternatives/cost for approval, never minute polling. Extensive 1,000+ transitions/five-ten-room load later release gate.

## Phases and verification

- 1A Feasibility/architecture: dictionary rights, guest/privacy/atomic commands/timer/idle design. Representative live timing/privacy/concurrency/recovery proof only after separately approved Cloud; document investigation first.
- 1B Interactive sample-data visuals: lobby/selection/Monarch controls/game/chat/standings/reconnect/results/house preview. Clearly labelled isolated preview, not fake multiplayer or production demo controls. STOP for visual approval before remaining multiplayer.
- 1C Lobby/guest/multiplayer: QR/code/readiness/roles/recovery/scoped realtime/atomic commands/scheduler; representative distinct-session tests.
- 2 Complete core Rotation: four/ten distinct guests, full rotation/no-solver/races/host loss/frozen scores/spoilers/mobile keyboards/shared-guess summaries.
- 3 Full Rotation: verified/computed hints/fractional rates (+0.25/s each, final +0.50, cap 2); all core Decrees, private draw-three/choose-up-to-two/one-active, impossible replacements/duplicate-info protection/public progress; advanced Prophecies/grace. Skip unavailable metadata; test freezes/privacy/rates/stacking/idempotence.
- 4 Seize: solver succeeds/defence retains/willing Abdication; rounds/time/target/configurable three-reign default; test succession/endings.
- 5 Oracle: curated five difficulty bands by familiarity/frequency/spelling; licensed verified definition/example/pronunciation/origin; local Lexicon/optional Adaptive/cooperative ten words. No generative model per guess.
- 6 Houses: two balanced houses/same secret-clock/separate prefixes-private feeds/shared countdown/individual stats/one completion bonus per house to first solver; both totals at reveal. Normalised uneven discovery confirmed, formula pending. Test forged membership/subscriptions.
- 7 Optional/release: first-only extras/unverified votes/milestone Decrees/honours/map/crests/banners/titles; security/abuse/retention/load/cost review; publishing separately approved.

Rule tests: prefix/length/scoring/cooldown/freezes/races/privacy/succession/deadlines. Representative security/authoritative timing gates private playtest; extensive 1,000+ transitions/five-ten-room load gates release, not first visuals. No security waiver. Report actual results; nothing tested yet.

## Idle efficiency and conditional costs

Propose shared scheduler armed on first timed game/disarmed after last under lifecycle lock; verify permissions/atomicity/concurrent start-stop/crash/restart/pending deadlines. Never disarm because players disconnect. No continuous idle gameplay polling if feasible. 24h expiry: on-access plus agreed sparse cleanup, which may delay auto-pause. Less polling does not prove fewer billed instance-hours.

Hypothetical 30min/room/day, 30-day month: nine guessers×6 guesses/min=1,620; 60 chats+120 system events; conservatively 1,800 events×10 recipients=18,000 deliveries; 20,000 server requests, 2KB snapshots≈0.036GB, ten pageviews. No draft/AI. Five/ten scenarios assume same 30min/day; longer operation scales variable traffic. Shared sweep≈1,800 starts/window for all room counts.

Current quotes: realtime 0.0000125 credits/message, worker requests 0.0000015/request, egress 0.45/GB, pageviews 0.00152/view. Conditional variable usage/room=0.225+0.03+0.0162+0.0152=0.2864 credits/window. Fanout/bytes/retries/presence/meter mapping unmeasured.

| Scenario | Variable credits/30min | Per 30 days | Sweep starts/window |
|---|---:|---:|---:|
| No players | 0 assumed gameplay | 0 gameplay only | 0 if disarm verified |
| One 10-player room/day | 0.2864 | 8.592 | 1,800 |
| Five concurrent rooms/day | 1.432 | 42.96 | 1,800 shared |
| Ten concurrent rooms/day | 2.864 | 85.92 | 1,800 shared |

ADD compute/storage/other meters to every row. Pico 0.0774192 credits/instance-hour=55.741824/continuous 720h month; Micro 74.304/month. Hypothetical 15 billed Pico hours=1.161288, NOT forecast: daily play may keep database active continuously; stopping scheduler is not billing pause. Database allocation 0.00085616/GB-hour≈0.6164352/GB-month. Size suitability/allocation/idle hours/auth/maintenance/actual bytes unknown: no reliable all-in cost or cash bill yet. Read-only cost lookup supplies quotes, not gameplay measurements or coverage.

Cloud consumes credits even without buying top-ups; grant does not prove available coverage; exhaustion may pause gameplay. No enablement/resizing/top-ups/spending changes/external services/publishing without explicit approval. Hosting documented free/HTTPS, not latency guarantee; region locks, request limits apply. External Supabase/worker/scheduler separately billed, migration not automatic. Verify broad English dictionary/morphology/metadata/library licences; no paid dictionary/AI/analytics. Local QR/drawn crown/avatars/tiles need no media/chat vendor.

## Confirmed decisions and remaining blockers

Confirmed: host/Monarch may coincide; all-pass temporary Oracle; selection expiry random suggested word; 30s host grace; seats/scores entire match; 24h inactive expiry; shared victory on ties; host bypass off; Prophecy +15; configurable three-reign default; local Lexicon; normalised uneven discoveries; written-clue moderation social feedback; first-only bonuses deferred. Social feedback never replaces spoiler blocking.

Technical blockers: guest/privacy proof, 1s scheduler/idle restart, dictionary rights/coverage, measured costs/capacity; live Cloud tests require permission. User input later: region/budget/explicit Cloud approval, normalisation formula (propose discovery×smaller-house-size/own-size, completion unscaled), phrases/milestone stacking/vote details. Core written clues deferred; simple length/prediction recommended.

Plan confirmation only; WAIT for next implementation prompt. Visual approval gates 1C/2. Cloud/infrastructure/spending/publishing need separate explicit approval.

Sources: uploaded brief/screenshots/refinements; Lovable docs Cloud/Database/Jobs/Workflows/Auth/Hosting/Credits; cost tool quotes 25 December 2026. Conditional estimates, not bills.
