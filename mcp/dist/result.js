/** MCP tool result helpers with BigInt-safe JSON serialization. */
function replacer(_key, value) {
    return typeof value === "bigint" ? value.toString() : value;
}
export function ok(data) {
    return {
        content: [{ type: "text", text: JSON.stringify(data, replacer, 2) }],
    };
}
export function fail(message) {
    return {
        content: [{ type: "text", text: JSON.stringify({ error: message }, replacer, 2) }],
        isError: true,
    };
}
/** Run an async handler and convert thrown errors into a tool error result. */
export async function guard(fn) {
    try {
        return await fn();
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return fail(msg);
    }
}
