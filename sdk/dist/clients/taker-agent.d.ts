import { type Address, type Hex } from "viem";
import { LensClient } from "./lens.js";
import { FrontierClientBase, type ClientOptions } from "./base.js";
import type { Quote, SwapParams } from "../types.js";
/**
 * High-level taker orchestration: quote through the lens, apply slippage,
 * approve the router for input + taker fee, then execute exact-input swaps.
 */
export declare class TakerAgent extends FrontierClientBase {
    readonly router: Address;
    readonly lens: LensClient;
    private readonly opts;
    constructor(routerAddress: Address, lensAddress: Address, opts: ClientOptions);
    /** Quote a buy (token1 -> token0). */
    quoteBuy(book: Address, amount1In: bigint): Promise<Quote>;
    /** Quote a sell (token0 -> token1). */
    quoteSell(book: Address, amount0In: bigint, maxRuns?: bigint): Promise<Quote>;
    /**
     * Buy token0 with token1 through the router. If `minOut` is omitted the agent
     * quotes and applies `slippageBps` (default 50 = 0.50%).
     */
    buy(book: Address, params: SwapParams & {
        slippageBps?: number;
    }): Promise<Hex>;
    /** Sell token0 for token1 through the router. */
    sell(book: Address, params: SwapParams & {
        slippageBps?: number;
        maxRuns?: bigint;
    }): Promise<Hex>;
    private resolveMinOut;
    private approveRouterFor;
    private execRouter;
    private ownerAddress;
}
//# sourceMappingURL=taker-agent.d.ts.map