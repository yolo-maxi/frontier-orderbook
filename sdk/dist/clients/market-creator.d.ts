import { type Address, type Hex } from "viem";
import { FrontierClientBase, type ClientOptions } from "./base.js";
import type { CreateMarketParams } from "../types.js";
/**
 * Creates and looks up geometric markets through `FrontierGeoBookFactory`.
 *
 * Validation mirrors the contract + skill.md required checks so agents fail
 * fast in TypeScript before paying gas.
 */
export declare class MarketCreator extends FrontierClientBase {
    readonly factory: Address;
    constructor(factory: Address, opts: ClientOptions);
    /**
     * Validate market parameters against the contract's invariants and the
     * skill.md checklist. Throws on the first problem found.
     */
    static validate(p: CreateMarketParams): void;
    /** Existing default (first-created) book for a pair, or zero address. */
    defaultBook(token0: Address, token1: Address): Promise<Address>;
    /** Book for a pair + specific spacing, or zero address. */
    getBook(token0: Address, token1: Address, tickSpacing: number): Promise<Address>;
    bookCount(): Promise<bigint>;
    /**
     * Create a market (fee-enabled when fees are non-zero, zero-fee otherwise).
     * Returns the tx hash; use {@link createMarketAndWait} to also get the book
     * address from the BookCreated event.
     */
    createMarket(p: CreateMarketParams): Promise<Hex>;
    /**
     * Create a market, wait for the receipt, and decode the new book address
     * from the `BookCreated` event.
     */
    createMarketAndWait(p: CreateMarketParams): Promise<{
        hash: Hex;
        book: Address;
    }>;
}
//# sourceMappingURL=market-creator.d.ts.map