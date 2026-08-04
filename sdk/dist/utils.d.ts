/**
 * Apply a downward slippage tolerance to an expected output amount and return
 * the minimum acceptable output (rounded down).
 *
 * @param expectedOut quoted output amount
 * @param slippageBps tolerance in basis points (e.g. 50 = 0.50%)
 */
export declare function applySlippage(expectedOut: bigint, slippageBps: number): bigint;
/** Add a taker fee (in bps) on top of a gross input to get the total to approve. */
export declare function grossInputWithTakerFee(grossInput: bigint, takerFeeBps: number): bigint;
/** Subtract a maker fee (in bps) from gross proceeds to get net proceeds. */
export declare function netProceedsAfterMakerFee(grossProceeds: bigint, makerFeeBps: number): bigint;
/** True if a tick is aligned to the given spacing. */
export declare function isTickAligned(tick: number, tickSpacing: number): boolean;
/** Round a tick down to the nearest spacing-aligned tick (toward -inf). */
export declare function floorToSpacing(tick: number, tickSpacing: number): number;
/** Round a tick up to the nearest spacing-aligned tick (toward +inf). */
export declare function ceilToSpacing(tick: number, tickSpacing: number): number;
/**
 * Convert a tick to a floating-point price of token1 per token0 on the
 * geometric curve: price = 1.0001^tick. For display/estimation only; on-chain
 * settlement uses fixed-point geometric math.
 */
export declare function tickToPrice(tick: number): number;
/** Inverse of {@link tickToPrice}. Returns a (non-aligned) real-valued tick. */
export declare function priceToTick(price: number): number;
/** Default deadline: current time plus `seconds` (default 300). */
export declare function deadlineFromNow(seconds?: number): bigint;
//# sourceMappingURL=utils.d.ts.map