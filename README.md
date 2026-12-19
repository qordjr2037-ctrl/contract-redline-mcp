# Contract Redline & NDA Review MCP (`contract-redline-mcp`)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-qordjr2037-ctrl-contract-redline-mcp-90a404b9/badge.svg)](https://www.tensorblock.co/mcp/servers/github-qordjr2037-ctrl-contract-redline-mcp-90a404b9)

Zero-dependency **Model Context Protocol (MCP)** server and offline web checker to audit B2B SaaS contracts, MSAs, and NDAs for auto-renewal traps, uncapped liability, unilateral price increases, and broad AI-training IP clauses.

- **Free browser checker (no data uploaded):** https://qordjr2037-ctrl.github.io/contract-redline-mcp/
- **Managed contract review & renewal tracking:** [SignFlow](https://4eok.185.8.106.224.sslip.io/h/O110?utm_source=github-readme&utm_medium=contract-redline-mcp)

## MCP Tools

| Tool | What it checks |
|---|---|
| `audit_contract_clauses` | Flags auto-renewal windows, uncapped liability, price hikes, AI training IP clauses, non-refundable lock-in, and suggests redline language |
| `check_renewal_trap` | Calculates exact non-renewal cutoff date, days remaining, and annual spend at risk |
| `compare_nda_risk` | Detects one-way NDAs, residual knowledge clauses, non-solicit traps, and missing survival terms |

## Quick Start (Claude Desktop / Cursor)

Download `contract-redline-mcp-1.0.0.mcpb` from [Releases](https://github.com/qordjr2037-ctrl/contract-redline-mcp/releases) or run directly:

```json
{
  "mcpServers": {
    "contract-redline": {
      "command": "node",
      "args": ["/path/to/contract-redline-mcp/index.js"]
    }
  }
}
```
