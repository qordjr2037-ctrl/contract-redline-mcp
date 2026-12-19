# Free B2B Contract Redline & NDA Risk Checker (`contract-redline-mcp`)

> **Run a free 5-second contract audit in your browser (no login, 100% client-side, Ironclad / Juro / DocuSign CLM alternative):**
> **[Open Free Contract Redline Checker →](https://qordjr2037-ctrl.github.io/contract-redline-mcp/?utm_source=gh-readme&utm_medium=contract-redline-mcp)** · 1-click free automated redline report delivered in 5 seconds (no credit card required).

Zero-dependency **free B2B SaaS contract redline checker, auto-renewal trap auditor, and Model Context Protocol (MCP) server** to audit MSAs, SaaS order forms, and NDAs for auto-renewal lock-ins, uncapped liability, unilateral price increases, and broad AI-training IP clauses.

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
