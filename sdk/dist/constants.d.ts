/** Maximum maker or taker fee, in basis points, enforced by the contracts. */
export declare const MAX_FEE_BPS = 1000;
/** Denominator for fee bps math (100% = 10_000 bps). */
export declare const FEE_BPS_DENOMINATOR = 10000n;
/** The geometric book price curve base: price(tick) = 1.0001^tick. */
export declare const TICK_BASE = 1.0001;
/**
 * Selectors for the position-management functions on GeometricFrontierBook,
 * useful for scoped grants through the PermissionRegistry. These are the
 * 4-byte function selectors (keccak of the canonical signature).
 */
export declare const BOOK_SELECTORS: {
    readonly claim: "0x379607f5";
    readonly claimTo: "0xac3b68e3";
    readonly cancel: "0x40e58ee5";
    readonly cancelWithWitness: "0x260cfd8f";
    readonly claimBid: "0x21113057";
    readonly claimBidTo: "0xabccb5ef";
    readonly cancelBid: "0x9703ef35";
    readonly cancelBidWithWitness: "0x56e172a2";
    readonly requote: "0xbcf82d31";
    readonly requoteBid: "0x84616e58";
    readonly transferPosition: "0x55bd513f";
};
//# sourceMappingURL=constants.d.ts.map