import type { Address, Hex } from "viem";
import { BookClient } from "./book.js";
import { type ClientOptions } from "./base.js";
import type { Side } from "../types.js";
/**
 * High-level maker orchestration over a single book: validates ranges, handles
 * approvals, and places/manages ask and bid positions.
 *
 * - Asks sell token0 for token1 over a range strictly above the current tick.
 * - Bids buy token0 with token1 over a range at or below the current tick.
 */
export declare class MakerAgent {
    readonly book: BookClient;
    private readonly opts;
    constructor(bookAddress: Address, opts: ClientOptions);
    /** Validate that a range is spacing-aligned and ordered for the given side. */
    validateRange(side: Side, lower: number, upper: number): Promise<void>;
    /**
     * Place an ask: sell token0 over [lower, upper). Approves `inputApproval` of
     * token0 to the book (defaults to `liquidity`) then deposits.
     */
    placeAsk(lower: number, upper: number, liquidity: bigint, inputApproval?: bigint): Promise<Hex>;
    /**
     * Place a bid: buy token0 over [lower, upper). The quote (token1) needed is
     * supplied via `quoteApproval` because it depends on the geometric curve;
     * compute it with the lens or your own quoting engine.
     */
    placeBid(lower: number, upper: number, liquidity: bigint, quoteApproval: bigint): Promise<Hex>;
    /**
     * Helper to build an ask range `count` levels wide starting `offset` spacings
     * above the current tick.
     */
    askRangeAbove(offsetSpacings: number, widthSpacings: number): Promise<{
        lower: number;
        upper: number;
    }>;
    /** Helper to build a bid range `width` levels wide ending at/below current. */
    bidRangeBelow(offsetSpacings: number, widthSpacings: number): Promise<{
        lower: number;
        upper: number;
    }>;
    claim(side: Side, positionId: bigint): Promise<Hex>;
    cancel(side: Side, positionId: bigint): Promise<Hex>;
    /** Net claimable proceeds for a position (token1 for asks, token0 for bids). */
    claimable(side: Side, positionId: bigint): Promise<bigint>;
    requote(side: Side, positionId: bigint, newLower: number, newUpper: number, newLiquidity: bigint): Promise<Hex>;
    private approveIfNeeded;
}
//# sourceMappingURL=maker-agent.d.ts.map