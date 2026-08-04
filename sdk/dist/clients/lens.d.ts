import type { Address } from "viem";
import { FrontierClientBase, type ClientOptions } from "./base.js";
import type { BookSummary, DepthLevel, Quote } from "../types.js";
/** Read-only quote/depth helper around `FrontierLens`. */
export declare class LensClient extends FrontierClientBase {
    readonly address: Address;
    constructor(address: Address, opts: ClientOptions);
    private read;
    /** Quote buying token0 with `amount1In` of token1. */
    quoteBuy(book: Address, amount1In: bigint): Promise<Quote>;
    /** Quote selling `amount0In` of token0 for token1. `maxRuns` bounds the scan. */
    quoteSell(book: Address, amount0In: bigint, maxRuns: bigint): Promise<Quote>;
    /** Aggregated bid/ask depth levels between two ticks. */
    depth(book: Address, fromTick: number, toTick: number, maxLevels: bigint): Promise<DepthLevel[]>;
    /** One-call book summary (current tick, spacing, tokens, best ask/bid). */
    summary(book: Address, scanWindow: number): Promise<BookSummary>;
}
//# sourceMappingURL=lens.d.ts.map