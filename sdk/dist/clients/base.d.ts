import type { Account, Address, Hex, PublicClient, WalletClient } from "viem";
/**
 * Shared construction options for every Frontier client. A `PublicClient` is
 * always required for reads; a `WalletClient` is required only for write
 * helpers. The `account` is used when a WalletClient is configured without a
 * default account.
 */
export interface ClientOptions {
    publicClient: PublicClient;
    walletClient?: WalletClient;
    account?: Account | Address;
}
/** Base class that resolves the writing account and guards write paths. */
export declare abstract class FrontierClientBase {
    readonly publicClient: PublicClient;
    readonly walletClient?: WalletClient;
    protected readonly account?: Account | Address;
    constructor(opts: ClientOptions);
    /** Returns the wallet client or throws a clear error if not configured. */
    protected requireWallet(): WalletClient;
    /** Resolves the account used to send transactions. */
    protected requireAccount(): Account | Address;
    /**
     * Wait for a transaction receipt. Thin wrapper so callers can
     * `await client.waitForReceipt(hash)` without importing viem helpers.
     */
    waitForReceipt(hash: Hex): Promise<import("viem").TransactionReceipt>;
}
//# sourceMappingURL=base.d.ts.map