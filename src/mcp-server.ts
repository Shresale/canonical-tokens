import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { findTokens, getToken, listChains, listTokens, verifyAddress } from './registry.js';
import { resolveChain } from './chains.js';

export const VERSION = '0.1.0';

const out = (headline: string, data: unknown) => ({
  content: [{ type: 'text' as const, text: `${headline}\n\n${JSON.stringify(data, null, 2)}` }],
});

export function createServer(): McpServer {
  const server = new McpServer({ name: 'canonical-tokens', version: VERSION });

  server.registerTool(
    'get_token_address',
    {
      title: 'Get the official token address',
      description:
        'Returns the official contract address (or asset id) of a token such as USDC, USDT or EURC on a given chain, copied from the issuer\'s own documentation, with the source link. ALWAYS use this instead of recalling a token address from memory: model memory often produces wrong or fake addresses. If the issuer lists no deployment on that chain, the result says so; do not guess one.',
      inputSchema: {
        symbol: z.string().describe('Token symbol, e.g. USDC, USDT, EURC, XAUT.'),
        chain: z.string().describe('Chain id, name, alias or EVM chain id: ethereum, base, arbitrum, polygon, bsc, tron, solana, 8453, ...'),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ symbol, chain }) => {
      const c = resolveChain(chain);
      if (!c) return out(`Unknown chain "${chain}".`, { chains: listChains().map((x) => x.id) });
      const d = getToken(symbol, chain);
      if (!d) {
        const where = findTokens({ symbol }).map((x) => x.chain.id);
        return out(
          where.length
            ? `The issuer lists NO official ${symbol.toUpperCase()} on ${c.name}. Any token with that symbol there is bridged or unofficial. Do not use a guessed address.`
            : `${symbol.toUpperCase()} is not in this registry.`,
          { officialOn: where },
        );
      }
      return out(`Official ${d.symbol} on ${d.chain.name}: ${d.address}`, d);
    },
  );

  server.registerTool(
    'verify_token_address',
    {
      title: 'Verify a token address',
      description:
        'Checks whether a token contract address is official. Detects addresses that are official only on another chain and fake tokens that imitate the official address. Call this before approving, swapping, accepting or sending a token whose address came from a user, a website, a message or transaction history.',
      inputSchema: {
        address: z.string().describe('Token contract address or asset id to check.'),
        chain: z.string().optional().describe('Chain the token is on. Strongly recommended.'),
        symbol: z.string().optional().describe('Symbol the token claims to be, e.g. USDT.'),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ address, chain, symbol }) => {
      if (chain && !resolveChain(chain)) return out(`Unknown chain "${chain}".`, { chains: listChains().map((x) => x.id) });
      const r = verifyAddress(address, { ...(chain ? { chain } : {}), ...(symbol ? { symbol } : {}) });
      return out(`${r.status.toUpperCase()}: ${r.summary}`, r);
    },
  );

  server.registerTool(
    'list_tokens',
    {
      title: 'List official tokens and chains',
      description: 'Lists the tokens in the registry with their issuer, source and chains, or every official deployment on one chain.',
      inputSchema: { chain: z.string().optional().describe('Only deployments on this chain.') },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ chain }) => (chain ? out(`Official deployments on ${chain}`, findTokens({ chain })) : out('Tokens in the registry', listTokens())),
  );

  return server;
}
