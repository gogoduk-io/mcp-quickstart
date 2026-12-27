# GoGoDuk Remote MCP Server — Quickstart

[![GoGoDuk MCP connector](https://glama.ai/mcp/connectors/com.gogoduk.mcp/go-go-duk/badges/score.svg)](https://glama.ai/mcp/connectors/com.gogoduk.mcp/go-go-duk)

Connect **Cursor**, **Claude Code**, **Claude Desktop**, **Windsurf**, or **VS Code Copilot** directly to **GoGoDuk Map APIs** via the Model Context Protocol (MCP) — no local server or binary required.

- **Endpoint URL:** `https://mcp.gogoduk.com/mcp`
- **Transport:** Streamable HTTP (`POST` JSON-RPC 2.0)
- **Discovery (`initialize`, `tools/list`, `resources/list`, `resources/read`):** Public (no API key needed)
- **Execution (`tools/call`):** Requires a free GoGoDuk API key (`geocoding:read` scope)

---

## Free Forever Quota

Get your API key in 30 seconds at **[app.gogoduk.com](https://app.gogoduk.com)** — no credit card required:

- **500 Live requests/day** + **200 Sandbox requests/day** (reset daily at `00:00 ICT / UTC+7`)
- Up to **180 requests/minute** shared with REST APIs
- Additional anti-loop guard on `mcp.gogoduk.com`: **20 requests / 10 seconds per IP**

---

## Available MCP Tools

| Tool Name | Underlying Endpoint | Description |
| --- | --- | --- |
| `suggest_vietnam_address` | `GET /v1/suggest` | Autocomplete Vietnam addresses and POIs (supports both post-2025 34-province 2-tier names and legacy 63-province / old-district names like `Quận 6`, `Kiên Giang`). |
| `resolve_place` | `GET /v1/place/resolve` | Resolve a `placeId` into coordinates (`lat`, `lon`), normalized address, 2-tier ward/commune, and province/city. |
| `reverse_geocode_point` | `GET /v1/reverse` | Find nearest addresses and POIs around `(lat, lon)` with `distance_km` and confidence. |
| `lookup_vietnam_admin_2tier` | `GET /v1/reverse-geocode` | Fast coordinate-to-boundary lookup across 34 provinces/cities (level 4) and 3,323 wards/communes (level 8). |
| `check_quota_usage` | `GET /v1/usage` | Check today's usage, daily limit, remaining quota, and environment (`live` / `sandbox`). |

### Static Resources

- `gogoduk://docs/quickstart` — Connection setup and authentication overview.
- `gogoduk://docs/endpoints` — Concise parameter and tool reference.

---

## Client Setup

Replace `gdk_live_YOUR_API_KEY` with your API key from [app.gogoduk.com](https://app.gogoduk.com). Ready-to-copy files live under [`./configs`](./configs).

### 1. Cursor (`.cursor/mcp.json`)

Copy [`configs/cursor.mcp.json`](./configs/cursor.mcp.json) to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "gogoduk": {
      "url": "https://mcp.gogoduk.com/mcp",
      "headers": {
        "Authorization": "Bearer gdk_live_YOUR_API_KEY"
      }
    }
  }
}
```

### 2. Claude Code

```bash
claude mcp add --transport http gogoduk https://mcp.gogoduk.com/mcp \
  --header "Authorization: Bearer gdk_live_YOUR_API_KEY"
```

### 3. Claude Desktop

See [`configs/claude-desktop.json`](./configs/claude-desktop.json) or add a custom remote MCP server pointing to `https://mcp.gogoduk.com/mcp` with header:

```text
Authorization: Bearer gdk_live_YOUR_API_KEY
```

### 4. Windsurf / VS Code Copilot MCP

Copy [`configs/vscode-copilot.mcp.json`](./configs/vscode-copilot.mcp.json) to `.vscode/mcp.json`:

```json
{
  "servers": {
    "gogoduk": {
      "type": "http",
      "url": "https://mcp.gogoduk.com/mcp",
      "headers": {
        "X-API-Key": "gdk_live_YOUR_API_KEY"
      }
    }
  }
}
```

---

## Example Prompts to Try

Once connected in Cursor or Claude Code, try asking:

1. **Normalize a legacy Vietnam address to post-2025 2-tier units:**
   > "Use GoGoDuk to search for `88 Bãi Sậy, Quận 6`, resolve its coordinates, and tell me the new 2-tier ward and city name."
2. **Reverse-geocode GPS coordinates:**
   > "Find the nearest address and 2-tier administrative unit for `10.793112, 106.732458`."
3. **Batch-verify store coordinates while writing seed data:**
   > "Look up coordinates for Hồ Hoàn Kiếm (Hà Nội) and Cầu Rồng (Đà Nẵng) and output a typed TypeScript array."
4. **Check your remaining daily quota:**
   > "Check my GoGoDuk API quota usage for today."

---

## Smoke Test

Run the zero-dependency Node 18+ smoke test to verify public MCP discovery (`tools/list` + `resources/list`):

```bash
node scripts/smoke-test.mjs
```

Optionally pass `GOGODUK_API_KEY` to also test an authenticated `tools/call`:

```bash
GOGODUK_API_KEY=gdk_live_YOUR_API_KEY node scripts/smoke-test.mjs
```

### Quick `curl` Check

```bash
curl -sS -X POST "https://mcp.gogoduk.com/mcp" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

---

## Related Links

- **MCP Docs:** [gogoduk.com/docs/mcp](https://gogoduk.com/docs/mcp)
- **Dashboard & Free API Key:** [app.gogoduk.com](https://app.gogoduk.com)
- **TypeScript SDK (`@gogoduk/sdk`):** [github.com/gogoduk-io/sdk-ts](https://github.com/gogoduk-io/sdk-ts)
- **Next.js + MapLibre Starter:** [github.com/gogoduk-io/vietnam-address-picker](https://github.com/gogoduk-io/vietnam-address-picker)
- **Support:** [support@gogoduk.com](mailto:support@gogoduk.com) · [Telegram @gogoduk](https://t.me/gogoduk)

## License

[MIT](./LICENSE) © 2026 gogoduk-io
