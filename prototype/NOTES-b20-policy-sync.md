# B20 Policy Sync + Quarantine

This prototype is scoped to Base B20 transfer policy, not a made-up blacklist
API. The guard reads the same surfaces a real integration would read:

- `IB20.isPaused(IB20.PausableFeature.TRANSFER)` for market-level halt.
- `IB20.policyId(B20Constants.TRANSFER_SENDER_POLICY)` for the active sender
  policy on the B20 token.
- `StdPrecompiles.POLICY_REGISTRY.isAuthorized(policyId, account)` to determine
  whether an account is allowed to send that B20.

If the sender policy denies a maker, anyone may call
`quarantineBlockedPosition(positionId)` on the book. The book checks the current
B20 policy through the guard, removes that position from live liquidity, sends
recovered assets to the quarantine receiver, and records balances by rightful
owner and token. The caller receives nothing.

The owner cannot withdraw quarantine while the B20 sender policy still denies
them. This explicit guard matters because quarantine can contain non-B20
proceeds too; a blocked B20 holder should not be able to route policy-bound
exposure into freely movable numeraire. Once the policy admin unblocks the
account, anyone can sync the account cache and the owner can withdraw.

There is also an explicit policy-admin recovery path:
`recoverQuarantine(owner, token, to, amount)`. The recovery authority is the
admin of the current `TRANSFER_SENDER_POLICY` in the B20 policy registry.

Current prototype boundaries:

- Position quarantine is per-position. Off-chain keepers/indexers are expected
  to enumerate affected positions and call the permissionless function for each.
- The quarantine receiver currently lives in `B20PolicyGuard`. Before this is
  promoted from prototype to production shape, split the vault/accounting into
  an explicit `B20Quarantine` contract or rename the guard so the custody role
  is clear.
- The hook cache is reactive. `syncMarket` and `syncAccount` update cached hook
  state for hot-path deposit/sweep checks, while `quarantineBlockedPosition`
  always re-reads B20 policy at call time.
