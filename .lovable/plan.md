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

QR/link/code lobby, 4–10 ready guests, host transfer/rotation count; crown offers/pass/Abdication, 20-second private suggestions/rerolls/validated custom selection; next round, Coronation/rematch. Mid-round arrivals wait for a boundary.

Server English validation: case-insensitive, minimum two letters, compounds/plurals, no length cap; proper nouns/brands/phrases/repeat secrets/bypass off. Locked-prefix guesses, consecutive matches only, exact equality solves; before length reveal STARFISH can expose STAR for secret STAR, afterwards privately reject that longer full match. Repeats/no penalties/1-second cooldown.

90-second rounds, length at 45 seconds elapsed/final letter at 10 seconds remaining unless known/solution-giving; final clue never extends prefix. First solve freezes discoveries/hints/Monarch earnings, ends at min(original deadline, first solve+10s). Further guesses private; solved players chat only.

10/new prefix letter, +10 for 3+ in one guess including solve; completion 100/80 within 3s/60 through 6s/40 later; Monarch 1/second until first solve/timeout, rounded down once. No farming/double awards; completion hidden until reveal.

Combined guess/chat, retained separate drafts/private feedback, spoiler blocking, text-only chat/mute/report/removal, reconnect same seat/score, evidence-based matching summaries.

Defer voluntary hints/paid rates, Decrees, Prophecies, grace, first-only extras, other modes, rich metadata/Lexicon. No fake controls/active Decree bar.

## Visual contract

Preserve screenshot identity across lobby/selection/game/reconnect/results/errors: dotted #111b1a, #202c2b surfaces, #095844 stage, #ffda5b gold, #83edc7 mint, #f3f6e9 text; crown/italic Georgia title, cream dimensional offset-shadow tiles/yellow newest tile and colourful geometric faces. Persist light/dark preference; dark default.

Desktop retains board/left Order of Succession/right combined feed. Mobile retains expandable leader/own-rank strip/composer above keyboard. Test 320px, long words, ten names, safe areas/keyboard; labelled icons, focus, contrast, keyboard access, reduced motion/non-colour cues. No Solo Demo, pause, prototype restart or in-game mode selector.

Rival Houses: house accents, own private board/rival-count panel; mobile count strip/collapsible house standings/private feed. Never show both prefixes during play; compare boards/totals after reveal only.

## Technical architecture

TanStack Start plus Lovable Cloud database/private realtime proposed. Scaffold after approval; confirm region before Cloud. Verify guest auth: anonymous sessions preferred if supported; otherwise prove secure opaque sessions through authenticated server endpoints/scoped snapshots. No visible registration/browser-stored secrets. Built-in guest auth remains unconfirmed here.

Separate lifecycle, round engine, validation, scoring ledger, succession, hints/Decrees, predictions, matching and scoped projections. Shared mode policies, versioned game rules; Rival Houses one round/two boards.

```text
lobby -> selection -> active -> frozen countdown -> reveal
                       +---------- timeout --------^
reveal -> next crown offer / Coronation -> rematch
```

Store rooms/members/games/rounds/boards/commands/events/scores. Answers/suggestions/predictions/post-solve guesses server-private, not columns on readable rows. Enforce room/host/Monarch/house rights on reads/writes/subscriptions; code is invitation, not credential.

Idempotent transaction locks round, catches up deadlines, assigns authoritative receipt sequence, validates/applies command, writes ledger/sanitised events atomically. Ties use sequence; retries return original result. Receipt means transaction boundary, not client timestamp; test contention.

Private invalidations trigger scoped versioned snapshots/server time; gaps/reconnect resync. House membership gates subscriptions; rivals receive counts only. Presence advisory. Database timestamps own deadlines; browser clocks display only. Shared scheduler advances transitions without host tab; commands share catch-up. Earnings derive from intervals.

Reconnect credentials reclaim seats; one writer/seat/stale-command rejection; host transfers after agreed grace. Locked round survives Monarch loss; credential loss cannot promise cross-device recovery.

Future private transient draft evidence: max 2 checkpoints/second, server timestamps/prefix version, 4s grace, 5/independent letter once/player/letter; fresh letters full rate, no evidence/no grace. Never broadcast/log; discard after use/expiry. Verify logging/backups/deletion before storage choice. No phase-1 collection.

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

## Unresolved choices, separate from agreed rules

Confirm before relevant phase: region/budget, dictionary coverage; all-pass/selection expiry (recommend curated Oracle fallback); host/reconnect grace/retention (propose 30s/24-hour inactive-room expiry); matching honours/ties; phrases/custom bypass; first-only extras/Prophecy reward; milestone stacking/unverified votes; Seize cap/ending; uneven-house scaling/individual versus house completion; accountless Lexicon recovery. Optional switches off pending agreement.

Approval covers phases 1–2, retains later roadmap, not paid services/publishing. Confirm region before Cloud; separately approve timing fallback.

Sources: uploaded brief/four screenshots; Lovable docs features/database, jobs, workflows, cloud, authentication, hosting; introduction/credits-and-usage, out-of-credits; integrations/supabase. Scheduler performance/guest auth are verification gates.
