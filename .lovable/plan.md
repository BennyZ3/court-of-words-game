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

TanStack Start/Cloud proposed; guest anonymous auth if supported, otherwise proven opaque sessions/scoped endpoints. No secrets in client payload/storage/logs. Separate lifecycle/engine/validation/ledger/succession/Decrees/predictions/matching/projections; shared versioned mode policies, Houses one round/two boards.

```text
lobby -> selection -> active -> frozen countdown -> reveal
                       +---------- timeout --------^
reveal -> next role / Coronation -> rematch
```

Private answer/selection/prediction/post-solve stores; room/role/house checks on all reads/writes/subscriptions. Idempotent transaction locks round/catches up deadlines/assigns receipt sequence/validates command/writes ledger-events. Ties sequence, retries original result, client timestamps ignored.

Private realtime invalidations/scoped versioned snapshots/server time; missed events/reconnect resync. Rivals counts only, presence advisory. Database deadlines/shared scheduler-command catch-up; no host timer. Earnings use intervals; pending winning points private until settlement.

Seats/scores entire match; one writer/stale-command rejection/30s host transfer. Locked round survives disconnect; lost credentials cannot promise cross-device recovery. Future grace evidence: max2/s/server time/prefix version/4s/5 per independent letter once-player-letter, fresh full rate/no evidence no grace; never broadcast/log, discard after use/expiry, verify backups. No initial collection.

## Timing verification

Cloud supports pg_cron/subminute SQL, not guaranteed 1s here; standard Jobs/Workflows too coarse. No open request/setTimeout referee. After explicit setup approval verify version/permissions and representative shared 1s sweep. Proposed target p95≤1s/max≤2s deadline-to-commit under agreed load, zero early transitions/accepted late guesses/double settlement; not vendor guarantee.

Close all browsers: verify selection/hints/countdown/reveal via stored evidence/returning guest. Test delays/retries/races/disconnects/missed events; deterministic catch-up/one settlement. Log IDs/times, no secrets/drafts. Failure blocks ready multiplayer; offer measured external-worker/scheduler alternatives/cost for approval, never minute polling. Extensive 1,000+ transitions/five-ten-room load later release gate.

## Phased roadmap

- 1A Feasibility: dictionary/privacy/guest/atomic timer/idle architecture; representative timing/concurrency/recovery/security tests after separately approved Cloud. Document investigation first.
- 1B Interactive sample-data visuals: lobby/selection/Monarch/game/chat/standings/reconnect/results/house preview, clearly isolated preview, not multiplayer. STOP for visual approval.
- 1C Lobby/guest/multiplayer: QR/roles/readiness/recovery/private realtime/atomic scheduler; distinct-session tests.
- 2 Complete core Rotation: four/ten guests, rotations/no-solver/races/host loss/frozen scores/spoilers/mobile/shared guesses.
- 3 Full Rotation: hints/rates (+0.25/s each, final +0.50, cap2), all core Decrees draw3/choose≤2/one active, impossible replacements/duplicate-info protection/public progress; advanced predictions/grace. Verified metadata only; test privacy/freezes/stacking.
- 4 Seize: solver succeeds/defence retains/willing Abdication; host rounds/time/target/configurable three-reign cap.
- 5 Oracle: five familiarity-frequency-spelling bands/verified licensed definition-example-pronunciation-origin/local Lexicon/Adaptive/cooperative ten words; no per-guess AI.
- 6 Houses: balanced teams/same answer-clock/separate prefixes-feeds/shared countdown/stats/one completion bonus per house to first solver/totals at reveal; normalised uneven discoveries. Test rival access/forged membership.
- 7 Optional/release: first-only extras/votes/milestone Decrees/honours/map/crests/banners/titles/security-abuse-retention-load-cost review.

Rule tests prefix/length/scores/cooldown/freezes/races/privacy/succession/deadlines. Representative secure timing/recovery gates playtest; extensive 1,000+ transitions/five-ten-room load gates release. Nothing tested yet.

## Idle efficiency and cost scenarios

Investigate one shared scheduler armed at first timed game/disarmed after last, lifecycle-locked. Verify permissions/atomic start-stop/crash/restart/pending deadlines. Never stop for disconnections. No idle gameplay polling if feasible. 24h expiry needs on-access enforcement/agreed sparse cleanup; cleanup can delay idle pause. Fewer sweeps≠fewer billed hours.

Hypothetical 30min/day/room, 30-day month: nine guessers×6 guesses/min=1,620; 60 chats+120 system events; 1,800 events×10 recipients=18,000 deliveries, 20,000 requests, 2KB snapshots=0.036GB, ten pageviews. No drafts/AI. Five/ten rows assume same daily duration.

Tool quotes: realtime .0000125/message, requests .0000015/request, egress .45/GB, pageviews .00152/view. Credits/window=.225+.03+.0162+.0152=.2864/room. Fanout/bytes/retries/presence/meter mapping unmeasured.

| Scenario | Variable credits/window | Per 30 days | Sweep starts/window |
|---|---:|---:|---:|
| No players | 0 gameplay assumed | 0 gameplay only | 0 if disarm verified |
| One 10-player room/day | .2864 | 8.592 | 1,800 |
| Five concurrent rooms/day | 1.432 | 42.96 | 1,800 shared |
| Ten concurrent rooms/day | 2.864 | 85.92 | 1,800 shared |

ADD compute/storage/other meters. Pico .0774192 credits/hour=55.741824/720h month; Micro 74.304/month. Hypothetical 15 Pico hours=1.161288, NOT forecast: daily play can keep backend active continuously. Database .00085616/GB-hour=.6164352/GB-month. Size/allocation/idle hours/auth/maintenance unknown: no reliable all-in/cash cost. Quotes not runtime/coverage evidence.

No Cloud/resizing/top-ups/spending/infrastructure/publish without approval. Cloud consumes credits without purchases; grant not guaranteed coverage; exhaustion may pause game. Hosting documented free/HTTPS, not latency guarantee; region locks/request limits apply. External backend/worker separately billed, migration not automatic. Verify dictionary/metadata/library licences. No paid dictionary/AI/analytics/media/chat vendor; QR local/avatars drawn.

## Confirmed decisions and remaining blockers

Confirmed: host may be Monarch; all-pass Oracle; expiry random suggested word; 30s host grace; seats/scores entire match; 24h inactive expiry; shared victory; host bypass off; Prophecy15; configurable three-reign default; local Lexicon; normalised uneven discovery; written clues social feedback, never replacing spoiler blocking; first-only extras deferred.

Blockers: guest/privacy proof, 1s scheduler/idle restart, dictionary rights, measured costs/capacity. Live Cloud tests need permission. User input later: region/budget/Cloud approval, normalisation formula (propose discovery×smaller-house-size/own-size, completion unscaled), phrases/milestone stacking/vote rules.

Confirm plan only; WAIT for next implementation prompt. Visual approval gates 1C/2; Cloud/infrastructure/spending/publishing separately approved.

Sources: uploads; Lovable docs; cost-tool quotes 25 December 2026. Conditional estimates, not bills.
