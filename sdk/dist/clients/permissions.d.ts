import type { Address, Hex } from "viem";
import { FrontierClientBase, type ClientOptions } from "./base.js";
/**
 * Selector-scoped delegation through `PermissionRegistry`. Prefer
 * {@link grantBundle} with an expiry over {@link grantFull}.
 */
export declare class PermissionClient extends FrontierClientBase {
    readonly registry: Address;
    constructor(registry: Address, opts: ClientOptions);
    private write;
    /** Grant a single selector with no expiry. */
    grant(operator: Address, target: Address, selector: Hex): Promise<Hex>;
    /** Grant a single selector that auto-expires at `expiry` (unix seconds). */
    grantWithExpiry(operator: Address, target: Address, selector: Hex, expiry: bigint): Promise<Hex>;
    /** Grant a bundle of selectors that all expire at `expiry`. */
    grantBundle(operator: Address, target: Address, selectors: readonly Hex[], expiry: bigint): Promise<Hex>;
    /** Grant every selector on a target. Use only for trusted automation. */
    grantFull(operator: Address, target: Address): Promise<Hex>;
    revoke(operator: Address, target: Address, selector: Hex): Promise<Hex>;
    revokeAll(operator: Address, target: Address): Promise<Hex>;
    /** Read whether `operator` may call `selector` on `target` for `user`. */
    isAuthorized(user: Address, operator: Address, target: Address, selector: Hex): Promise<boolean>;
    /** Read the expiry timestamp for a grant (0 = none). */
    expiryOf(user: Address, operator: Address, target: Address, selector: Hex): Promise<number>;
}
//# sourceMappingURL=permissions.d.ts.map