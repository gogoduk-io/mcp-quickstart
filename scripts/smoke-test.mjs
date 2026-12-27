#!/usr/bin/env node

const MCP_ENDPOINT = process.env.GOGODUK_MCP_URL || "https://mcp.gogoduk.com/mcp";
const API_KEY = (process.env.GOGODUK_API_KEY || "").trim();

const EXPECTED_TOOLS = [
  "suggest_vietnam_address",
  "resolve_place",
  "reverse_geocode_point",
  "lookup_vietnam_admin_2tier",
  "check_quota_usage",
];

const EXPECTED_RESOURCES = [
  "gogoduk://docs/quickstart",
  "gogoduk://docs/endpoints",
];

function parseMcpBody(text, contentType) {
  if (contentType && contentType.includes("text/event-stream")) {
    const dataLines = text
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trim())
      .filter((line) => line && line !== "[DONE]");

    if (dataLines.length === 0) {
      throw new Error(`No data payload found in SSE response:\n${text.slice(0, 400)}`);
    }
    return JSON.parse(dataLines[dataLines.length - 1]);
  }
  return JSON.parse(text);
}

async function rpc(method, params = {}, id = 1, auth = false) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (auth && API_KEY) {
    headers.Authorization = `Bearer ${API_KEY}`;
  }

  const res = await fetch(MCP_ENDPOINT, {
    method: "POST",
    headers,
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} on ${method}: ${text.slice(0, 400)}`);
  }

  const payload = parseMcpBody(text, res.headers.get("content-type") || "");
  if (payload.error) {
    throw new Error(`JSON-RPC error on ${method}: ${JSON.stringify(payload.error)}`);
  }
  return payload.result;
}

async function main() {
  console.log(`Testing MCP endpoint: ${MCP_ENDPOINT}`);

  const toolsResult = await rpc("tools/list", {}, 1);
  const toolNames = (toolsResult?.tools || []).map((t) => t.name);
  console.log(`Discovered tools (${toolNames.length}): ${toolNames.join(", ")}`);

  for (const name of EXPECTED_TOOLS) {
    if (!toolNames.includes(name)) {
      throw new Error(`Missing expected tool: ${name}`);
    }
  }

  const resourcesResult = await rpc("resources/list", {}, 2);
  const resourceUris = (resourcesResult?.resources || []).map((r) => r.uri);
  console.log(`Discovered resources (${resourceUris.length}): ${resourceUris.join(", ")}`);

  for (const uri of EXPECTED_RESOURCES) {
    if (!resourceUris.includes(uri)) {
      throw new Error(`Missing expected resource: ${uri}`);
    }
  }

  if (API_KEY) {
    console.log("GOGODUK_API_KEY provided — running authenticated tools/call test...");
    const callResult = await rpc(
      "tools/call",
      {
        name: "suggest_vietnam_address",
        arguments: { input: "88 bãi sậy quận 6" },
      },
      3,
      true,
    );
    if (!callResult || callResult.isError) {
      throw new Error(`Authenticated tools/call failed: ${JSON.stringify(callResult)}`);
    }
    console.log("Authenticated suggest_vietnam_address call succeeded.");
  } else {
    console.log("Skipping authenticated tools/call (set GOGODUK_API_KEY to enable).");
  }

  console.log("All MCP smoke tests passed.");
}

main().catch((err) => {
  console.error("MCP smoke test failed:", err.message || err);
  process.exit(1);
});
