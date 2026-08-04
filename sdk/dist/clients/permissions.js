import { permissionRegistryAbi } from "../abi/PermissionRegistry.js";
import { FrontierClientBase } from "./base.js";
/**
 * Selector-scoped delegation through `PermissionRegistry`. Prefer
 * {@link grantBundle} with an expiry over {@link grantFull}.
 */
export class PermissionClient extends FrontierClientBase {
    registry;
    constructor(registry, opts) {
        super(opts);
        this.registry = registry;
    }
    write(functionName, args) {
        const wallet = this.requireWallet();
        return wallet.writeContract({
            chain: wallet.chain,
            account: this.requireAccount(),
            address: this.registry,
            abi: permissionRegistryAbi,
            functionName: functionName,
            args: args,
        });
    }
    /** Grant a single selector with no expiry. */
    grant(operator, target, selector) {
        return this.write("grant", [operator, target, selector]);
    }
    /** Grant a single selector that auto-expires at `expiry` (unix seconds). */
    grantWithExpiry(operator, target, selector, expiry) {
        return this.write("grantWithExpiry", [operator, target, selector, expiry]);
    }
    /** Grant a bundle of selectors that all expire at `expiry`. */
    grantBundle(operator, target, selectors, expiry) {
        return this.write("grantSelectorBundle", [operator, target, selectors, expiry]);
    }
    /** Grant every selector on a target. Use only for trusted automation. */
    grantFull(operator, target) {
        return this.write("grantFull", [operator, target]);
    }
    revoke(operator, target, selector) {
        return this.write("revoke", [operator, target, selector]);
    }
    revokeAll(operator, target) {
        return this.write("revokeAll", [operator, target]);
    }
    /** Read whether `operator` may call `selector` on `target` for `user`. */
    async isAuthorized(user, operator, target, selector) {
        return this.publicClient.readContract({
            address: this.registry,
            abi: permissionRegistryAbi,
            functionName: "isAuthorizedCall",
            args: [user, operator, target, selector],
        });
    }
    /** Read the expiry timestamp for a grant (0 = none). */
    async expiryOf(user, operator, target, selector) {
        return this.publicClient.readContract({
            address: this.registry,
            abi: permissionRegistryAbi,
            functionName: "permissionExpiry",
            args: [user, operator, target, selector],
        });
    }
}
//# sourceMappingURL=permissions.js.map