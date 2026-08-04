import { type Address, type Hex } from "viem";
import { FrontierClientBase, type ClientOptions } from "./base.js";
/** Minimal ERC20 helper for approvals and balance reads. */
export declare class Erc20Client extends FrontierClientBase {
    readonly address: Address;
    constructor(address: Address, opts: ClientOptions);
    allowance(owner: Address, spender: Address): Promise<bigint>;
    balanceOf(owner: Address): Promise<bigint>;
    approve(spender: Address, amount: bigint): Promise<Hex>;
    /**
     * Ensure `spender` has at least `amount` allowance from `owner`, approving
     * exactly `amount` if not. Returns the approval tx hash if one was sent.
     */
    ensureAllowance(owner: Address, spender: Address, amount: bigint): Promise<Hex | undefined>;
}
//# sourceMappingURL=erc20.d.ts.map