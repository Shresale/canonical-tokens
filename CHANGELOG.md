# Changelog

## 0.1.1

- `npx -y canonical-tokens mcp` starts the MCP server, so MCP clients and registries can run it without `--package`.
- Listed in the official MCP Registry as `io.github.Shresale/canonical-tokens` (`server.json`, `mcpName` in package.json).

## 0.1.0

First release.

- Official deployments of USDC and EURC (Circle) and USDT and XAUT (Tether) on 40+ chains, copied from the issuers' own pages, each with its source link and check date.
- `getToken`, `findTokens`, `verifyAddress` (official, wrong chain, lookalike fake, unknown), `resolveChain` with common aliases and EVM chain ids.
- CLI (`canonical-tokens`) and MCP server (`canonical-tokens-mcp`) for AI agents.
- `tokens.json` for use from any language.
- Daily verification of every address against the issuer's page and on-chain.
