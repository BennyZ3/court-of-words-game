# Court of Words plan

## Agreed scope

Core first/advanced roadmap retained. Brief overrides demo/screenshots define identity. No code/services yet. Current approval: documentation-only 1A and interactive frontend 1B. Timing/privacy/mobile first. British English/4–10 browser guests/no install-registration.

## Four strangers finish Royal Rotation

Ava hosts; Ben/Cara/Dev join her QR (code/link alternative), choose names/faces and ready up. Host may also be Monarch. Rotation offers everyone crown/pass.

Ben privately chooses CANDLE in 20s; no other client gets suggestions/answer. He cannot guess. 90s begins with C/no length. Ava CASTLE→CA/+10; Cara repeats against CA/+0; Dev CANDY→CAND/+20. Keep compatible drafts; length at45s unless solution-giving.

Ava solves at50s: announce her, not answer; freeze all public scores/ranks/winning discoveries/prefixes/hints/Monarch earnings, end60s. Cara +2s/Dev +5s solves private; Ava chat only/spoilers blocked.

Settlement: Ava30+100, Cara80, Dev20+60, Ben50. “Ava and Cara shared CASTLE” is evidence, not independent thought/personality. Continue rotation→Coronation/standings/shared victory if tied/rematch. Illustrative; server order decides.

## Core slice and visual contract

QR/link/code/4–10 ready guests/rotations/pass/Abdication/private20s suggestions-rerolls-custom selection. Arrivals wait for boundary; rounds/Coronation/rematch.

Curated secrets separate from broad licensed British/American guess dictionary and metadata/custom words; British interface. Case-insensitive, minimum two letters, compounds/plurals/no cap; proper nouns/brands/phrases/repeats of secrets off, host spelling bypass off. Prefix guesses/consecutive matches/exact solves; STARFISH may expose STAR for secret STAR before length reveal, afterwards longer full match privately rejected. Repeated guesses/no penalties/1s cooldown.

90s play; length at 45s elapsed/final letter at 10s remaining unless known/solution-giving; final clue never extends prefix. First solve freezes prefixes/hints/earnings AND every public score/rank change including winning discoveries; pending points publish together at settlement. End min(original deadline, first solve+10s). Later guesses private; solved players chat only. No indirect score/chat/notification leaks.

10/new prefix letter, +10 for 3+ in one guess including solve; completion 100/80 within 3s/60 through 6s/40 later; Monarch 1/s until first solve/timeout, rounded down once; no farming/double awards. Include unpaid voluntary length reveal and optional private first-solver prediction/+15 at settlement; full bonuses/Decrees/advanced Prophecies/grace deferred.

Guess/chat/separate drafts/private feedback/text-only/mute/report/removal/recovery/shared guesses, not independent thought.

All screens: dotted #111b1a/#202c2b surfaces/#095844 stage/#ffda5b gold/#83edc7 mint/#f3f6e9 text; crown/italic Georgia title/cream offset-shadow tiles/yellow newest/geometric faces. Dark default/optional persisted light. Desktop board/left standings/right feed; mobile expandable leader-own-rank/composer above keyboard. Test320px/long words/ten names/keyboard/focus/contrast/labels/reduced motion. No Solo Demo/pause/restart/in-game mode selector. Houses own private board/feed/rival count; both boards/totals only at reveal.

## Technical architecture

TanStack Start/Cloud; verify anonymous auth or secure opaque sessions/scoped endpoints. No client/log secrets. Separate lifecycle/engine/validation/ledger/succession/Decrees/predictions/matching/projections; shared versioned mode policies, Houses one round/two boards.

```text
lobby -> selection -> active -> frozen countdown -> reveal
                       +---------- timeout --------^
reveal -> next role / Coronation -> rematch
```

Private answer/selection/prediction/post-solve stores; room/role/house checks on all reads/writes/subscriptions. Idempotent transaction locks round/catches up deadlines/assigns receipt sequence/validates command/writes ledger-events. Ties sequence, retries original result, client timestamps ignored.

Investigate sanitised incremental private events with sequence/version, duplicate rejection and permission-scoped reducers to avoid per-event snapshot fetches. Full snapshots for join/reconnect/recovery or sequence gaps; no secret payloads. Compare costs/security against invalidation-refetch, not proven savings. Rivals counts only, presence advisory. Database deadlines/shared scheduler-command catch-up; no host timer. Earnings use intervals; pending winning points private until settlement.

Seats/scores entire match; one writer/stale-command rejection/30s host transfer. Locked round survives disconnect; lost credentials cannot promise cross-device recovery. Future grace evidence: max2/s/server time/prefix version/4s/5 per independent letter once-player-letter, fresh full rate/no evidence no grace; never broadcast/log, discard after use/expiry, verify backups. No initial collection.

## Timing verification

pg_cron/subminute SQL supported, 1s unverified; Jobs/Workflows too coarse. No request/setTimeout referee. After setup approval test shared1s sweep/version/permissions. Proposed target p95≤1s/max≤2s deadline-to-commit under agreed load, zero early transitions/accepted late guesses/double settlement; not vendor guarantee.

Close browsers: verify selection/hints/countdown/reveal/returning guest. Test delays/retries/races/disconnects/missed events; deterministic catch-up/one settlement. Log IDs/times only. Failure blocks multiplayer; measured worker alternatives/cost need approval, never minute polling. Extensive1,000+ transitions/five-ten-room load at release.

## Phased roadmap

- 1A Feasibility: dictionary/privacy/guest/atomic timer/idle architecture; representative timing/concurrency/recovery/security tests after separately approved Cloud. Document investigation first.
- 1B Interactive frontend with replaceable sample data and reusable screens:
  - Welcome: create/join, player name/avatar, dark/light choice; no marketing splash.
  - Lobby: code/local QR/invite link, readiness, host settings/modes, connections.
  - Selection: three cards/reroll/custom spelling example/private Prophecy/Abdication/countdown.
  - Player gameplay: interactive guesses/chat, progressive tiles/automatic clues/animated standings/mobile collapse.
  - Monarch: private answer/survival points/voluntary length/prediction/live guesses.
  - Final countdown: answer hidden, frozen public scores/letters, private guesses/urgency.
  - Reveal: answer/sample definition, solvers/discovery-completion/Monarch/Prophecy/shared guesses.
  - Coronation: podium/standings/honours/personal stats/shared guesses/rematch/lobby.
  - Houses: selection/colours/crests/private feed/independent progress/shared clock.
  - Joining/reconnecting/disconnected/expired states.
  Separate development-only navigator accesses every screen/role/state, never production controls. Samples simulated, not live multiplayer; no security/timing claims. Check desktop/tablet/mobile/320px/reduced keyboard height, contrast/focus/reduced motion. Keep screenshot identity, royal typography/tactile tiles/geometric faces; no SaaS dashboard/excessive gradients/decorative panels. Work in manageable increments; STOP for visual approval.
- 1C Lobby/guest/multiplayer: QR/roles/readiness/recovery/private realtime/atomic scheduler; distinct-session tests.
- 2 Complete core Rotation: four/ten guests, rotations/no-solver/races/host loss/frozen scores/spoilers/mobile/shared guesses.
- 3 Full Rotation: hints/rates (+0.25/s each, final +0.50, cap2), all core Decrees draw3/choose≤2/one active, impossible replacements/duplicate-info protection/public progress; advanced predictions/grace. Verified metadata only; test privacy/freezes/stacking.
- 4 Seize: solver succeeds/defence retains/willing Abdication; host rounds/time/target/configurable three-reign cap.
- 5 Oracle: five familiarity-frequency-spelling bands/verified licensed definition-example-pronunciation-origin/local Lexicon/Adaptive/cooperative ten words; no per-guess AI.
- 6 Houses: balanced teams/same answer-clock/separate prefixes-feeds/shared countdown/stats/one completion bonus per house to first solver/totals at reveal; normalised uneven discoveries. Test rival access/forged membership.
- 7 Optional/release: first-only extras/votes/milestone Decrees/honours/map/crests/banners/titles/security-abuse-retention-load-cost review.

Rule tests prefix/length/scores/cooldown/freezes/races/privacy/succession/deadlines. Secure timing/recovery gates playtest; 1,000+ transitions/five-ten-room load gates release. Untested.

## Idle efficiency and cost scenarios

Investigate one shared scheduler armed at first timed game/disarmed after last, lifecycle-locked. Verify permissions/atomic start-stop/crash/restart/pending deadlines. Never stop for disconnections. No idle gameplay polling if feasible. 24h expiry needs on-access enforcement/agreed sparse cleanup; cleanup can delay idle pause. Fewer sweeps≠fewer billed hours.

Assume30min/day/room,30-day month: nine guessers×6 guesses/min=1,620; 60 chats+120 system events; 1,800 events×10 recipients=18,000 deliveries, 20,000 requests, 2KB snapshots=0.036GB, ten pageviews. No drafts/AI. Five/ten rows assume same daily duration.

Tool quotes: realtime .0000125/message, requests .0000015/request, egress .45/GB, pageviews .00152/view. Credits/window=.225+.03+.0162+.0152=.2864/room. Fanout/bytes/retries/meter mapping unmeasured.

| Scenario | Variable credits/window | Per 30 days | Sweep starts/window |
|---|---:|---:|---:|
| No players | 0 gameplay assumed | 0 gameplay only | 0 if disarm verified |
| One 10-player room/day | .2864 | 8.592 | 1,800 |
| Five concurrent rooms/day | 1.432 | 42.96 | 1,800 shared |
| Ten concurrent rooms/day | 2.864 | 85.92 | 1,800 shared |

ADD compute/storage/other meters. Pico .0774192 credits/hour=55.741824/720h month; Micro 74.304/month. Hypothetical 15 Pico hours=1.161288, NOT forecast: daily play can keep backend active continuously. Database .00085616/GB-hour=.6164352/GB-month. Size/allocation/idle hours/auth/maintenance unknown: no reliable all-in/cash cost. Quotes≠runtime/coverage.

No Cloud/spending/infrastructure/publish without approval. Cloud consumes credits without purchases; grant not guaranteed coverage; exhaustion may pause game. Hosting documented free/HTTPS, not latency guarantee; region locks/request limits apply. External backend/worker separately billed; migration manual. Verify dictionary/metadata/library licences. No paid dictionary/AI/vendor; local QR/avatars.

## Confirmed decisions and remaining blockers

Confirmed: host may be Monarch; all-pass Oracle; expiry random suggested word; 30s host grace; seats/scores entire match; 24h inactive expiry; shared victory; host bypass off; Prophecy15; configurable three-reign default; local Lexicon; normalised uneven discovery; written clues social feedback, never replacing spoiler blocking; first-only extras deferred.

Blockers: guest/privacy proof, 1s scheduler/idle restart, dictionary rights, measured costs/capacity. Live Cloud tests need permission. Later input: region/budget/Cloud; scaling (discovery×smaller-house-size/own-size, completion unscaled); phrases/stacking/votes.

Current request authorises documentation-only 1A and frontend 1B; no Cloud/resources/purchases/infrastructure/publishing. Live-infrastructure feasibility remains pending separate approval. STOP after prototype for visual approval; no 1C/2. Present this scoped update for build-mode approval before editing app files.

Sources: uploads/docs/cost quotes 25 Dec 2026. Not bills.
