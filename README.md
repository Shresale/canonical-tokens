# canonical-tokens

**The official contract address of USDC, USDT, EURC and more on every chain, straight from the issuer, with the source link.** A tiny TypeScript library, CLI, MCP server and plain JSON file for wallets, scripts and AI agents.

[![CI](https://github.com/Shresale/canonical-tokens/actions/workflows/ci.yml/badge.svg)](https://github.com/Shresale/canonical-tokens/actions/workflows/ci.yml)
[![Verify addresses](https://github.com/Shresale/canonical-tokens/actions/workflows/verify.yml/badge.svg)](https://github.com/Shresale/canonical-tokens/actions/workflows/verify.yml)
![license](https://img.shields.io/badge/license-MIT-blue)

```text
$ npx canonical-tokens get USDC base
0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913
USD Coin on Base
source: https://developers.circle.com/stablecoins/usdc-contract-addresses (checked 2026-12-20)

$ npx canonical-tokens check 0xdac17f958d2ee523a2206206994597c13d831ec7 --chain bsc --symbol USDT
⚠️  WRONG-CHAIN  0xdac17f958d2ee523a2206206994597c13d831ec7
   This address is official only on other chains (USDT on Ethereum), not on BNB Smart Chain. ...
   Tether lists no official USDT on BNB Smart Chain; any USDT there is bridged or unofficial.
```

## Why

- **AI agents make up token addresses.** Ask a model for "USDC on Arbitrum" and it may answer with the bridged USDC.e, an address from another chain, or one that never existed. An agent that then approves or sends tokens loses money.
- **Fake tokens copy symbols and addresses.** Scammers deploy tokens named USDT with addresses that start and end like the real one.
- **Existing token lists answer a different question.** They list what a DEX can trade, including bridged versions, and rarely say who vouches for an address.

canonical-tokens keeps only what the issuer itself publishes. Every token links to the issuer page its addresses were copied from, and a [daily workflow](.github/workflows/verify.yml) re-checks every address against that page and on-chain.

## What's inside

63 official deployments on 45 chains:

| Token | Issuer | Chains | Source |
|---|---|---|---|
| USDC | Circle | 38 | [Circle docs](https://developers.circle.com/stablecoins/usdc-contract-addresses) |
| EURC | Circle | 10 | [Circle docs](https://developers.circle.com/stablecoins/eurc-contract-addresses) |
| USDT (USD₮) | Tether | 13 | [tether.to](https://tether.to/en/supported-protocols/) |
| XAUT (XAU₮) | Tether | 2 | [tether.to](https://tether.to/en/supported-protocols/) |

EVM chains, Solana, Tron, Aptos, Sui, Starknet, Stellar, NEAR, TON, XRPL, Algorand, Hedera, Polkadot Asset Hub, Tezos and more. Run `npx canonical-tokens chains` for the full list.

What is deliberately **not** included: bridged versions (USDC.e, USDT on chains Tether does not list), wrapped tokens and anything an issuer does not publish itself. If the issuer lists no deployment on a chain, the answer is "none", never a guess.

## Install

```bash
npm install canonical-tokens
```

Node.js 20 or newer. The library itself needs no other packages; only the MCP server uses the official MCP SDK.

## Library

```ts
import { getToken, verifyAddress, findTokens, resolveChain } from 'canonical-tokens';

getToken('USDC', 'arbitrum')?.address;  // '0xaf88d065e77c8cC2239327C5EDb3A432268e5831'
getToken('USDT', 'trc20')?.address;     // 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'
getToken('USDT', 'base');               // undefined: Tether lists no USDT on Base

const r = verifyAddress(tokenFromUser, { chain: 'base', symbol: 'USDC' });
r.status;   // 'official' | 'wrong-chain' | 'lookalike' | 'unknown'
r.summary;  // plain-English explanation
r.expected; // the official deployment you should use instead, if any

findTokens({ chain: 8453 });           // every official token on Base
resolveChain('bep20')?.id;             // 'bsc'
```

Each deployment carries `symbol`, `name`, `issuer`, `chain` (id, name, EVM `chainId`), `address`, `kind` (`contract`, `asset-id`, `denom`, `jetton`, `account`, `type`, `issued-currency`), optional `tokenId`, `source` and `checked`.

Chains accept ids (`base`), names (`OP Mainnet`), common aliases (`arb`, `matic`, `bep20`, `trc20`, `sol`) and EVM chain ids (`8453`).

### Verify statuses

| Status | Meaning |
|---|---|
| `official` | The issuer lists this exact address for this token (and chain, if given). |
| `wrong-chain` | Official, but on another chain or for another token. Do not reuse addresses across chains. |
| `lookalike` | Not official, and its first and last characters copy an official address: a fake token. |
| `unknown` | Not in the registry. Possibly bridged or unofficial; `expected` shows the official one when it exists. |

Hex addresses compare case-insensitively; base58 and other formats compare exactly.

## CLI

```bash
npx canonical-tokens get USDT ethereum
npx canonical-tokens list --chain polygon
npx canonical-tokens list --symbol EURC
npx canonical-tokens check <address> --chain base --symbol USDC
npx canonical-tokens tokens
npx canonical-tokens chains
```

Add `--json` for machine-readable output. `check` exits `0` (official), `2` (wrong chain or unknown), `3` (lookalike) or `1` (error).

## MCP server for AI agents

`canonical-tokens-mcp` is a stdio MCP server with three read-only tools that need no network or API key:

- `get_token_address`: official address of a symbol on a chain, or a clear "none listed".
- `verify_token_address`: is this address official, on another chain, or a fake?
- `list_tokens`: tokens, chains and sources.

**Claude Code**

```bash
claude mcp add canonical-tokens -- npx -y --package=canonical-tokens canonical-tokens-mcp
```

**Claude Desktop, Cursor and other clients**

```json
{
  "mcpServers": {
    "canonical-tokens": {
      "command": "npx",
      "args": ["-y", "--package=canonical-tokens", "canonical-tokens-mcp"]
    }
  }
}
```

A good line for your agent's instructions: *"Never write a token contract address from memory. Use `get_token_address`, and check any address you are given with `verify_token_address`."*

Pairs well with [addrguard](https://github.com/Shresale/addrguard), which checks the *recipient* address before a payment.

## Plain JSON

Not using JavaScript? [`tokens.json`](tokens.json) has the same data, regenerated on every build:

```bash
curl -s https://raw.githubusercontent.com/Shresale/canonical-tokens/main/tokens.json
```

## How the data stays correct

- Addresses are copied from the issuer's own page, recorded with that page and the date.
- CI checks that EVM addresses pass EIP-55, Tron addresses pass base58check, and there is one deployment per token per chain.
- Every day, [`verify.yml`](.github/workflows/verify.yml) re-reads each issuer page to confirm every address is still listed, and checks EVM contracts on-chain (contract exists, `symbol()` matches). Any mismatch opens an issue.

## Contributing

New tokens and chains are welcome as long as the issuer itself lists them. See [CONTRIBUTING.md](CONTRIBUTING.md), or [open an issue](../../issues/new/choose) with the address and the issuer link.

## Releases

Bump `version` in `package.json` and push to `main`; the [Release workflow](.github/workflows/release.yml) builds, tests, creates the GitHub release and publishes to npm through trusted publishing.

## Disclaimer

This is a convenience registry, not financial or security advice. Issuers can add, migrate or retire deployments; the `source` link is the final word.

## License

MIT
