import { getAddress } from "viem";
import { frontierRouterAbi } from "../abi/FrontierRouter.js";
import { BookClient } from "./book.js";
import { Erc20Client } from "./erc20.js";
import { LensClient } from "./lens.js";
import { FrontierClientBase } from "./base.js";
import { applySlippage, deadlineFromNow, grossInputWithTakerFee } from "../utils.js";
/**
 * High-level taker orchestration: quote through the lens, apply slippage,
 * approve the router for input + taker fee, then execute exact-input swaps.
 */
export class TakerAgent extends FrontierClientBase {
    router;
    lens;
    opts;
    constructor(routerAddress, lensAddress, opts) {
        super(opts);
        this.router = routerAddress;
        this.lens = new LensClient(lensAddress, opts);
        this.opts = opts;
    }
    /** Quote a buy (token1 -> token0). */
    quoteBuy(book, amount1In) {
        return this.lens.quoteBuy(book, amount1In);
    }
    /** Quote a sell (token0 -> token1). */
    quoteSell(book, amount0In, maxRuns = 256n) {
        return this.lens.quoteSell(book, amount0In, maxRuns);
    }
    /**
     * Buy token0 with token1 through the router. If `minOut` is omitted the agent
     * quotes and applies `slippageBps` (default 50 = 0.50%).
     */
    async buy(book, params) {
        const minOut = await this.resolveMinOut(book, "buy", params);
        const to = (params.to ?? this.ownerAddress());
        const deadline = params.deadline ?? deadlineFromNow();
        await this.approveRouterFor(book, "buy", params.amountIn);
        return this.execRouter("buyExactIn", [book, params.amountIn, minOut, to, deadline]);
    }
    /** Sell token0 for token1 through the router. */
    async sell(book, params) {
        const minOut = await this.resolveMinOut(book, "sell", params);
        const to = (params.to ?? this.ownerAddress());
        const deadline = params.deadline ?? deadlineFromNow();
        await this.approveRouterFor(book, "sell", params.amountIn);
        return this.execRouter("sellExactIn", [book, params.amountIn, minOut, to, deadline]);
    }
    async resolveMinOut(book, dir, params) {
        if (params.minOut > 0n)
            return params.minOut;
        const slippageBps = params.slippageBps ?? 50;
        const quote = dir === "buy"
            ? await this.quoteBuy(book, params.amountIn)
            : await this.quoteSell(book, params.amountIn, params.maxRuns ?? 256n);
        return applySlippage(quote.amountOut, slippageBps);
    }
    async approveRouterFor(book, dir, amountIn) {
        const bookClient = new BookClient(book, this.opts);
        const [token, takerFeeBps] = await Promise.all([
            dir === "buy" ? bookClient.token1() : bookClient.token0(),
            bookClient.takerFeeBps(),
        ]);
        const needed = grossInputWithTakerFee(amountIn, takerFeeBps);
        const erc20 = new Erc20Client(token, this.opts);
        await erc20.ensureAllowance(this.ownerAddress(), this.router, needed);
    }
    execRouter(functionName, args) {
        const wallet = this.requireWallet();
        return wallet.writeContract({
            chain: wallet.chain,
            account: this.requireAccount(),
            address: this.router,
            abi: frontierRouterAbi,
            functionName: functionName,
            args: args,
        });
    }
    ownerAddress() {
        const account = this.account ?? this.walletClient?.account;
        if (!account)
            throw new Error("TakerAgent requires a wallet account");
        return getAddress(typeof account === "string" ? account : account.address);
    }
}
//# sourceMappingURL=taker-agent.js.map