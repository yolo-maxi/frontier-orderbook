# Goal: B20 frozen-account permissionless position quarantine

Repo: `/home/xiko/uniswap-tools/order-book-hook`
Branch: `b20-policy-sync-quarantine`

Context:
- Current branch already has a first B20 policy-sync prototype:
  - `prototype/src/policy/IB20Policy.sol`
  - `prototype/src/policy/MockB20PolicyToken.sol`
  - `prototype/src/policy/B20PolicyGuard.sol`
  - `prototype/test/B20PolicySync.t.sol`
  - `prototype/NOTES-b20-policy-sync.md`
- Full `cd prototype && /home/xiko/.foundry/bin/base-forge test` passed before this handoff: 218 passed, 0 failed, 2 skipped.
- There is existing untracked workspace noise (`sdk/`, `mcp/`, `indexer/`, node_modules-ish output). Do not delete broad directories unless you have proved they are generated and safe. Focus on the policy prototype.

Fran correction / acceptance criterion:
- Single-account freeze is NOT supposed to merely set `accountQuarantined[owner]` and block new deposits.
- There must be a `withdrawPosition` / `quarantinePosition` style function that can be called permissionlessly if and only if the position owner/account is frozen by the issuer.
- That function should pull the frozen user's maker orders involving this B20 token out of the live market and put the recovered value in a quarantine contract/accounting destination.
- Caller must never receive the funds. The rightful frozen owner remains the beneficiary, with issuer/recovery semantics preserved.

Implementation brief:
1. Inspect current book ownership/cancel/claim/internal-balance APIs before editing.
2. Design the narrowest prototype change that makes frozen-account positions removable from live liquidity by any caller only when issuer policy says the owner is frozen.
3. Prefer explicit quarantine accounting/contract for the prototype. If the existing book cannot transfer because B20 blocks frozen account transfers, model the required production path carefully and add tests that prove caller cannot steal and the live position is removed/blocked.
4. Add tests to `prototype/test/B20PolicySync.t.sol` or a focused new test file:
   - non-frozen account: permissionless quarantine/withdraw reverts
   - issuer freezes owner, anyone syncs/calls function
   - frozen owner maker order is removed from fillable live liquidity
   - caller receives nothing
   - value is credited/escrowed to quarantine for the frozen owner or otherwise locked under the owner/recovery path
   - recovery/unfreeze path lets rightful owner or issuer-defined path complete as designed
5. Update `prototype/NOTES-b20-policy-sync.md` so the old residual is either removed or reframed with the new behavior.

Constraints:
- Keep changes scoped to the B20 policy prototype unless a small book API extension is truly needed.
- Do not rewrite the broader Frontier book architecture.
- Do not touch UI/indexer/SDK/MCP unless the contract change genuinely requires generated ABI/type updates; this sprint is contract semantics first.
- Preserve raw-unit accounting; multiplier remains UI-only.

Evaluation gates:
- `cd prototype && /home/xiko/.foundry/bin/base-forge build`
- `cd prototype && /home/xiko/.foundry/bin/base-forge test --match-path test/B20PolicySync.t.sol`
- `cd prototype && /home/xiko/.foundry/bin/base-forge test`
- `git diff --check`

Before finishing:
- Summarize the exact files changed.
- State the exact tests run and results.
- Call out any remaining semantic caveat honestly.
