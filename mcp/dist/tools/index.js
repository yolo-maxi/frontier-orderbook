import { registerLensTools } from "./lens.js";
import { registerMarketTools } from "./market.js";
import { registerMakerTools } from "./maker.js";
import { registerTakerTools } from "./taker.js";
import { registerPositionTools } from "./position.js";
export function registerAllTools(server, ctx) {
    registerLensTools(server, ctx);
    registerMarketTools(server, ctx);
    registerMakerTools(server, ctx);
    registerTakerTools(server, ctx);
    registerPositionTools(server, ctx);
}
