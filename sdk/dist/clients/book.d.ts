import type { Address, Hex } from "viem";
import { FrontierClientBase, type ClientOptions } from "./base.js";
import type { BookConfig, Position } from "../types.js";
/**
 * Typed wrapper around a single `GeometricFrontierBook`. Exposes read views and
 * the raw maker/taker write entrypoints. Higher-level orchestration (approvals,
 * quoting, slippage) lives in MakerAgent / TakerAgent.
 */
export declare class BookClient extends FrontierClientBase {
    readonly address: Address;
    constructor(address: Address, opts: ClientOptions);
    private read;
    private write;
    token0(): Promise<Address>;
    token1(): Promise<Address>;
    tickSpacing(): Promise<number>;
    currentTick(): Promise<number>;
    makerFeeBps(): Promise<number>;
    takerFeeBps(): Promise<number>;
    feeRecipient(): Promise<Address>;
    /** Fetch the full static + dynamic config of the book in one batch. */
    config(): Promise<BookConfig>;
    /** Decode a position record. */
    position(positionId: bigint): Promise<Position>;
    /** Net claimable token1 for an ask position (after maker fee). */
    claimable(positionId: bigint): Promise<bigint>;
    /** Net claimable token0 for a bid position (after maker fee). */
    bidClaimable(positionId: bigint): Promise<bigint>;
    unfilledPrincipal(positionId: bigint): Promise<bigint>;
    bidRefundable(positionId: bigint): Promise<bigint>;
    deposit(lower: number, upper: number, liquidity: bigint): Promise<Hex>;
    claim(positionId: bigint): Promise<Hex>;
    claimTo(positionId: bigint, target: number): Promise<Hex>;
    cancel(positionId: bigint): Promise<Hex>;
    cancelWithWitness(positionId: bigint, frontier: number): Promise<Hex>;
    requote(positionId: bigint, newLower: number, newUpper: number, newLiquidity: bigint): Promise<Hex>;
    depositBid(lower: number, upper: number, liquidity: bigint): Promise<Hex>;
    claimBid(positionId: bigint): Promise<Hex>;
    claimBidTo(positionId: bigint, target: number): Promise<Hex>;
    cancelBid(positionId: bigint): Promise<Hex>;
    cancelBidWithWitness(positionId: bigint, frontier: number): Promise<Hex>;
    requoteBid(positionId: bigint, newLower: number, newUpper: number, newLiquidity: bigint): Promise<Hex>;
    transferPosition(positionId: bigint, to: Address): Promise<Hex>;
    /**
     * Advanced direct sweep. Prefer {@link TakerAgent} (router path) for normal
     * swaps. Always set `maxFills`, `maxPay`, `minOut`, and `deadline`.
     */
    sweepWithLimits(target: number, maxFills: bigint, maxPay: bigint, minOut: bigint, deadline: bigint): Promise<Hex>;
}
//# sourceMappingURL=book.d.ts.map