import { frontierLensAbi } from "../abi/FrontierLens.js";
import { FrontierClientBase } from "./base.js";
/** Read-only quote/depth helper around `FrontierLens`. */
export class LensClient extends FrontierClientBase {
    address;
    constructor(address, opts) {
        super(opts);
        this.address = address;
    }
    read(functionName, args) {
        return this.publicClient.readContract({
            address: this.address,
            abi: frontierLensAbi,
            functionName: functionName,
            args: args,
        });
    }
    /** Quote buying token0 with `amount1In` of token1. */
    async quoteBuy(book, amount1In) {
        const r = (await this.read("quoteBuy", [book, amount1In]));
        return { amountOut: r[0], amountSpent: r[1], endTick: r[2] };
    }
    /** Quote selling `amount0In` of token0 for token1. `maxRuns` bounds the scan. */
    async quoteSell(book, amount0In, maxRuns) {
        const r = (await this.read("quoteSell", [book, amount0In, maxRuns]));
        return { amountOut: r[0], amountSpent: r[1], endTick: r[2] };
    }
    /** Aggregated bid/ask depth levels between two ticks. */
    async depth(book, fromTick, toTick, maxLevels) {
        const levels = (await this.read("depth", [book, fromTick, toTick, maxLevels]));
        return levels.map((l) => ({ tick: l.tick, askSize: l.askSize, bidSize: l.bidSize }));
    }
    /** One-call book summary (current tick, spacing, tokens, best ask/bid). */
    async summary(book, scanWindow) {
        const s = (await this.read("summary", [book, scanWindow]));
        return {
            currentTick: s.currentTick,
            tickSpacing: s.tickSpacing,
            token0: s.token0,
            token1: s.token1,
            bestAsk: s.bestAsk,
            bestBid: s.bestBid,
        };
    }
}
//# sourceMappingURL=lens.js.map