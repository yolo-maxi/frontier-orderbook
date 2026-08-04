Implement a copy-liquidity "zap" / auto-balance deposit path for the Frontier PM copy-liquidity UI.

Context:
- Repo/worktree: /home/xiko/frontier-worktrees/polymarket-pm-ui
- Branch: experiment/shadow-liquidity
- This worktree is dirty with existing shadow/copy-liquidity prototype changes. Inspect and preserve existing user/agent work; do not reset or blindly overwrite.
- Recent UI commits moved Copy liquidity under Buy/Sell -> Range -> Copy liquidity and wired the copy pane to selected YES/NO book.
- User wants users to be able to supply arbitrary funding into the copy pool. The system should auto-balance/zap surplus funding into the correct outcome:sUSDC ratio before depositing.

Product target:
- Keep `depositShadow` as the clean balanced primitive.
- Add a periphery/router-style zap path that can take arbitrary user input and atomically rebalance into the current copy pool ratio, then call `depositShadow`.
- UI should eventually present this as "Auto-balance into pool ratio", with preview of provided amounts, expected rebalance/swap, final deposited amounts, estimated copy shares, and slippage guard.
- Do not pretend excess funds are used if they are not. Be explicit in UI/preview.

Implementation expectations:
1. Inspect existing contracts, router, book, periphery patterns, tests, and ABI generation.
2. Decide the safest minimal periphery design. Prefer a separate periphery contract over bloating `RollingFrontierBook`.
3. Implement a zap function if feasible. It should:
   - accept arbitrary outcome token and/or quote token funding for one book;
   - read current shadow reserves;
   - determine whether input is outcome-heavy or quote-heavy relative to the pool ratio;
   - rebalance the surplus side using existing Frontier swap/book/router primitives where available;
   - enforce slippage/min-shares/deadline style protections;
   - call `depositShadow` with balanced amounts;
   - return/emit amounts swapped, amounts deposited, and shares minted;
   - refund unused dust.
4. If a fully safe on-chain zap is not feasible with current primitives, implement the cleanest partial contract/API plus a short design note explaining the missing primitive and exact next step. Do not fake it.
5. Add focused Solidity tests for:
   - balanced input behaves like raw `depositShadow`;
   - quote-heavy input is rebalanced and deposits;
   - outcome-heavy input is rebalanced and deposits;
   - slippage/min-shares guard prevents bad execution;
   - dust/refunds and approvals are sane;
   - empty pool / first depositor behavior is explicit.
6. Wire UI only after the contract/API is credible:
   - copy pane should allow arbitrary single-sided or mixed funding;
   - show an auto-balance preview;
   - show real on-chain funds language;
   - selected YES/NO book remains explicit.
7. Keep user-facing wording "Copy liquidity"; keep internal `shadow*` ABI names where required for compatibility.

Evaluation gates to run and keep fixing until clean or a real blocker is documented:
- `git diff --check`
- `cd prototype && forge build`
- targeted new Solidity tests
- `cd prototype && forge test` if runtime is reasonable
- `cd ui && pnpm build` if UI is touched

Before finishing:
- Commit intentional changes only, excluding generated build outputs and node_modules noise.
- Push branch to origin if all gates pass.
- Report concise summary, commit hash, tests run, and any blocker.
