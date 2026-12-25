# Phase 1A — documentation-only feasibility

No live services provisioned. The visual preview's local timers, sample secrets, fake participants and invitations are not a multiplayer implementation.

## Proposed architecture
TanStack Start UI reads permission-scoped projections. An authoritative transaction sequences commands, validates dictionary/prefix/role/deadline, locks round state and writes idempotent score entries and ordered events. Separate curated secret pool, broad British/American guess dictionary, metadata and custom room vocabulary. Licence/morphology audit remains pending; sample definitions are demonstration content.

## Incremental events versus snapshots
Prefer small sanitised events (public prefix advance, accepted public guess, public clue, membership, settlement) carrying round/ruleset version, monotonic stream sequence and unique event ID. Clients deduplicate and apply only contiguous events; a gap or version mismatch triggers scoped snapshot recovery. Join/reconnect uses a full snapshot and cursor; subscribe/buffer before snapshot, then discard events at/below its cursor to avoid races. Bound buffers and fall back to resync, never fabricate state.

Public, player-private and house streams need independently scoped cursors; hidden events must not create observable public sequence gaps or expose secrets via payload sizes/types. Winning guess emits solver announcement but no guess text, discovery deltas or rank updates. After first solve all public scores and prefixes freeze. Settlement publishes pending scores together. Client reducers cannot be the authority. Use private authorised subscriptions and server filtering; UI filtering alone is unsafe. Benchmark event delivery and targeted reads versus invalidate/refetch; savings unmeasured.

## Timing and idle resources
Investigate a shared database-only one-second due-round scheduler armed when first timed game starts and disarmed after last, coordinated by lifecycle lock. Verify schedule permissions, scheduling rollback semantics and start/stop race recovery before adoption. Never stop merely because all clients disconnect. Timestamp checks on commands share the transition routine. Selection expiry picks a suggested word; all pass temporarily invokes Oracle. Idle room expiry enforced on access with sparse cleanup, noting maintenance may delay idle pause. Less polling is not guaranteed fewer billed instance-hours.

## Pending proof, not claims
Live Cloud auth, row/subscription privacy, receipt ordering, second-level cadence, scheduler restart and actual cost/capacity are blocked by explicit service approval. Proposed representative timing goal p95≤1s/max≤2s under agreed playtest load, no early transitions/late guesses/double settlement. Close all clients and test automatic clues/settlement/selection. Representative distinct-session security/race/recovery tests gate private playtest. 1,000+ transitions and five/ten-room load gate release. No continuously held request or client timer as referee.

## Costs and decisions
Approved plan contains conditional credit scenarios, not measured bills. Compute/storage/idle hours are additive and unknown. Current prototype has no Cloud or game service. Region and budget need explicit approval before provisioning. External services/top-ups/publishing remain prohibited. Normalised uneven-team formula and optional phrase/Decree vote details remain later choices. Local device Lexicon is the owner's explicit future preference.
