/** Base class that resolves the writing account and guards write paths. */
export class FrontierClientBase {
    publicClient;
    walletClient;
    account;
    constructor(opts) {
        this.publicClient = opts.publicClient;
        this.walletClient = opts.walletClient;
        this.account = opts.account ?? opts.walletClient?.account;
    }
    /** Returns the wallet client or throws a clear error if not configured. */
    requireWallet() {
        if (!this.walletClient) {
            throw new Error("This operation requires a WalletClient. Construct the client with { walletClient, account }.");
        }
        return this.walletClient;
    }
    /** Resolves the account used to send transactions. */
    requireAccount() {
        const account = this.account ?? this.walletClient?.account;
        if (!account) {
            throw new Error("No account configured. Pass { account } or use a WalletClient with a default account.");
        }
        return account;
    }
    /**
     * Wait for a transaction receipt. Thin wrapper so callers can
     * `await client.waitForReceipt(hash)` without importing viem helpers.
     */
    async waitForReceipt(hash) {
        return this.publicClient.waitForTransactionReceipt({ hash });
    }
}
//# sourceMappingURL=base.js.map