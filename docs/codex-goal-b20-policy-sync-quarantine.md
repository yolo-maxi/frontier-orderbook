# Goal: B20 Reactive Policy Sync + Quarantine Sprint

You are working in the Frontier order-book repo on branch `b20-policy-sync-quarantine`, based on `origin/B20-testnet`.

Context:
- Frontier is adding Base B20 support.
- B20 Asset tokens can have issuer-controlled policy, pause/freeze/blocking behavior, and a multiplier/index view.
- Fran's product idea: do not continuously proactive-check every order. Instead, support reactive synchronization when B20 token/policy state changes outside the market.
- Anyone should be able to call a sync function when external policy state changes. The sync should update Frontier's internal state: e.g. quarantine a paused/frozen user's positions or pause an entire market if the connected token becomes frozen/paused.
- Quarantine means permissionless trigger, not permissionless theft: the caller can move affected positions into a recovery/quarantine state, but funds/claims remain keyed to the rightful owner/issuer-policy recovery path.

Your task:
1. Inspect the existing prototype architecture before editing:
   - `prototype/src/GeometricFrontierBook.sol`
   - `prototype/src/FrontierBookBase.sol`
   - existing permission/hook/shadow/copy tests
   - B20 setup from `B20-testnet` (`prototype/foundry.toml`, `prototype/lib/base-std` if present)
2. Design the smallest credible prototype for reactive policy sync:
   - market-level policy drift / paused-token mode
   - account/position-level quarantine where feasible
   - permissionless sync/quarantine trigger
   - owner/issuer recovery semantics described clearly
3. Implement a scoped prototype only if it fits the current architecture without a large rewrite.
   - Prefer a minimal interface/mock policy token if live B20 policy APIs are too hard to simulate locally.
   - Keep the matching hot path intact unless a tiny explicit check is necessary.
   - Do not invent unrelated UI work.
4. Add tests demonstrating the lifecycle:
   - normal order/position behavior before policy drift
   - external policy state changes
   - anyone can call sync/quarantine
   - normal fills/new orders are blocked or adapted after sync
   - rightful owner/issuer recovery path is represented
5. Add a short design note if implementation tradeoffs remain.

Important design constraints:
- Raw B20 units remain the accounting unit. The multiplier/index is UI-only.
- The interesting feature is policy-preserving markets with automatic/reactive quarantine on policy drift.
- A policy-bound claim/outcome must not launder the original policy domain into a freely movable asset.
- If a real token transfer would fail due to global pause, quarantine may need to be an internal accounting state rather than a separate transfer.
- Do not deploy, broadcast, or touch production services.

Evaluation gates:
- `cd prototype && /home/xiko/.foundry/bin/base-forge build`
- targeted tests for the new policy sync/quarantine lifecycle
- if feasible, `cd prototype && /home/xiko/.foundry/bin/base-forge test`
- `git diff --check`

Report back with:
- what you implemented
- tests/build results
- any architectural blockers or next sprint recommendations
