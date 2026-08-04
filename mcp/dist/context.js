import { createPublicClient, createWalletClient, http, } from "viem";
import { privateKeyToAccount } from "viem/accounts";
function optAddr(name) {
    const v = process.env[name];
    if (!v)
        return undefined;
    if (!/^0x[0-9a-fA-F]{40}$/.test(v)) {
        throw new Error(`${name} is not a valid address: ${v}`);
    }
    return v;
}
/**
 * Validate an RPC URL: it must parse and use the http(s) protocol. Errors never
 * include the raw URL because RPC endpoints commonly embed API keys / basic-auth
 * credentials that must not be logged.
 */
export function validateRpcUrl(raw, varName) {
    if (!raw) {
        throw new Error(`${varName} is required to start the Frontier MCP server`);
    }
    let parsed;
    try {
        parsed = new URL(raw);
    }
    catch {
        throw new Error(`${varName} is not a valid URL (must be an absolute http(s) URL)`);
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error(`${varName} must use http(s) (got protocol "${parsed.protocol.replace(/:$/, "")}")`);
    }
    return raw;
}
export function buildContext() {
    const rpcUrl = validateRpcUrl(process.env.FRONTIER_RPC_URL, "FRONTIER_RPC_URL");
    const chainId = process.env.FRONTIER_CHAIN_ID ? Number(process.env.FRONTIER_CHAIN_ID) : undefined;
    const chain = chainId
        ? {
            id: chainId,
            name: `chain-${chainId}`,
            nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
            rpcUrls: { default: { http: [rpcUrl] } },
        }
        : undefined;
    const publicClient = createPublicClient({ chain, transport: http(rpcUrl) });
    let account;
    let walletClient;
    const pk = process.env.FRONTIER_PRIVATE_KEY;
    if (pk) {
        const normalized = (pk.startsWith("0x") ? pk : `0x${pk}`);
        account = privateKeyToAccount(normalized);
        walletClient = createWalletClient({ account, chain, transport: http(rpcUrl) });
    }
    return {
        publicClient,
        walletClient,
        account,
        chain,
        addresses: {
            factory: optAddr("FRONTIER_FACTORY"),
            router: optAddr("FRONTIER_ROUTER"),
            lens: optAddr("FRONTIER_LENS"),
            registry: optAddr("FRONTIER_REGISTRY"),
            book: optAddr("FRONTIER_BOOK"),
        },
    };
}
/** Resolve an address argument, falling back to a configured default. */
export function resolveAddress(arg, fallback, label) {
    const v = arg ?? fallback;
    if (!v) {
        throw new Error(`No ${label} address provided and none configured. Pass it explicitly or set the corresponding FRONTIER_* env var.`);
    }
    if (!/^0x[0-9a-fA-F]{40}$/.test(v))
        throw new Error(`${label} is not a valid address: ${v}`);
    return v;
}
