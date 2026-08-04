import { geometricFrontierBookAbi } from "../abi/GeometricFrontierBook.js";
import { FrontierClientBase } from "./base.js";
/**
 * Typed wrapper around a single `GeometricFrontierBook`. Exposes read views and
 * the raw maker/taker write entrypoints. Higher-level orchestration (approvals,
 * quoting, slippage) lives in MakerAgent / TakerAgent.
 */
export class BookClient extends FrontierClientBase {
    address;
    constructor(address, opts) {
        super(opts);
        this.address = address;
    }
    read(functionName, args = []) {
        return this.publicClient.readContract({
            address: this.address,
            abi: geometricFrontierBookAbi,
            functionName: functionName,
            args: args,
        });
    }
    write(functionName, args = []) {
        const wallet = this.requireWallet();
        return wallet.writeContract({
            chain: wallet.chain,
            account: this.requireAccount(),
            address: this.address,
            abi: geometricFrontierBookAbi,
            functionName: functionName,
            args: args,
        });
    }
    // --- reads -------------------------------------------------------------
    async token0() {
        return this.read("token0");
    }
    async token1() {
        return this.read("token1");
    }
    async tickSpacing() {
        return this.read("tickSpacing");
    }
    async currentTick() {
        return this.read("currentTick");
    }
    async makerFeeBps() {
        return this.read("makerFeeBps");
    }
    async takerFeeBps() {
        return this.read("takerFeeBps");
    }
    async feeRecipient() {
        return this.read("feeRecipient");
    }
    /** Fetch the full static + dynamic config of the book in one batch. */
    async config() {
        const [token0, token1, tickSpacing, currentTick, feeRecipient, makerFeeBps, takerFeeBps, hooks, permissions] = await Promise.all([
            this.token0(),
            this.token1(),
            this.tickSpacing(),
            this.currentTick(),
            this.feeRecipient(),
            this.makerFeeBps(),
            this.takerFeeBps(),
            this.read("hooks"),
            this.read("permissions"),
        ]);
        return {
            address: this.address,
            token0,
            token1,
            tickSpacing,
            currentTick,
            feeRecipient,
            makerFeeBps,
            takerFeeBps,
            hooks,
            permissions,
        };
    }
    /** Decode a position record. */
    async position(positionId) {
        const r = (await this.read("positions", [positionId]));
        return {
            owner: r[0],
            lower: r[1],
            upper: r[2],
            liquidity: r[3],
            depositClock: r[4],
            claimedUpper: r[5],
            live: r[6],
            isBid: r[7],
        };
    }
    /** Net claimable token1 for an ask position (after maker fee). */
    async claimable(positionId) {
        return this.read("claimable", [positionId]);
    }
    /** Net claimable token0 for a bid position (after maker fee). */
    async bidClaimable(positionId) {
        return this.read("bidClaimable", [positionId]);
    }
    async unfilledPrincipal(positionId) {
        return this.read("unfilledPrincipal", [positionId]);
    }
    async bidRefundable(positionId) {
        return this.read("bidRefundable", [positionId]);
    }
    // --- ask maker writes --------------------------------------------------
    deposit(lower, upper, liquidity) {
        return this.write("deposit", [lower, upper, liquidity]);
    }
    claim(positionId) {
        return this.write("claim", [positionId]);
    }
    claimTo(positionId, target) {
        return this.write("claimTo", [positionId, target]);
    }
    cancel(positionId) {
        return this.write("cancel", [positionId]);
    }
    cancelWithWitness(positionId, frontier) {
        return this.write("cancelWithWitness", [positionId, frontier]);
    }
    requote(positionId, newLower, newUpper, newLiquidity) {
        return this.write("requote", [positionId, newLower, newUpper, newLiquidity]);
    }
    // --- bid maker writes --------------------------------------------------
    depositBid(lower, upper, liquidity) {
        return this.write("depositBid", [lower, upper, liquidity]);
    }
    claimBid(positionId) {
        return this.write("claimBid", [positionId]);
    }
    claimBidTo(positionId, target) {
        return this.write("claimBidTo", [positionId, target]);
    }
    cancelBid(positionId) {
        return this.write("cancelBid", [positionId]);
    }
    cancelBidWithWitness(positionId, frontier) {
        return this.write("cancelBidWithWitness", [positionId, frontier]);
    }
    requoteBid(positionId, newLower, newUpper, newLiquidity) {
        return this.write("requoteBid", [positionId, newLower, newUpper, newLiquidity]);
    }
    transferPosition(positionId, to) {
        return this.write("transferPosition", [positionId, to]);
    }
    // --- direct taker write -------------------------------------------------
    /**
     * Advanced direct sweep. Prefer {@link TakerAgent} (router path) for normal
     * swaps. Always set `maxFills`, `maxPay`, `minOut`, and `deadline`.
     */
    sweepWithLimits(target, maxFills, maxPay, minOut, deadline) {
        return this.write("sweepWithLimits", [target, maxFills, maxPay, minOut, deadline]);
    }
}
//# sourceMappingURL=book.js.map