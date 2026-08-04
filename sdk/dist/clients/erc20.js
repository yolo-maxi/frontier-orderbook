import { erc20Abi } from "viem";
import { FrontierClientBase } from "./base.js";
/** Minimal ERC20 helper for approvals and balance reads. */
export class Erc20Client extends FrontierClientBase {
    address;
    constructor(address, opts) {
        super(opts);
        this.address = address;
    }
    async allowance(owner, spender) {
        return this.publicClient.readContract({
            address: this.address,
            abi: erc20Abi,
            functionName: "allowance",
            args: [owner, spender],
        });
    }
    async balanceOf(owner) {
        return this.publicClient.readContract({
            address: this.address,
            abi: erc20Abi,
            functionName: "balanceOf",
            args: [owner],
        });
    }
    approve(spender, amount) {
        const wallet = this.requireWallet();
        return wallet.writeContract({
            chain: wallet.chain,
            account: this.requireAccount(),
            address: this.address,
            abi: erc20Abi,
            functionName: "approve",
            args: [spender, amount],
        });
    }
    /**
     * Ensure `spender` has at least `amount` allowance from `owner`, approving
     * exactly `amount` if not. Returns the approval tx hash if one was sent.
     */
    async ensureAllowance(owner, spender, amount) {
        const current = await this.allowance(owner, spender);
        if (current >= amount)
            return undefined;
        return this.approve(spender, amount);
    }
}
//# sourceMappingURL=erc20.js.map