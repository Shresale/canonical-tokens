import { resolveChain } from './chains.js';
import { formatDeployment, formatVerify } from './format.js';
import { findTokens, getToken, listChains, listTokens, verifyAddress } from './registry.js';

const HELP = `canonical-tokens: official token contract addresses, with sources

Usage:
  canonical-tokens get <SYMBOL> <chain>          official address, e.g. get USDC base
  canonical-tokens list [--symbol S] [--chain C] all official deployments
  canonical-tokens check <address> [--chain C] [--symbol S]
                                                 is this address official?
  canonical-tokens tokens                        tokens and their sources
  canonical-tokens chains                        supported chains
  canonical-tokens mcp                           start the MCP server (stdio)

Chains accept ids, names, aliases (arb, bep20, trc20, op ...) and EVM chain ids.
Add --json for machine-readable output.
Exit codes for check: 0 official, 2 wrong chain or unknown, 3 lookalike (fake), 1 error.`;

function parse(argv: string[]) {
  const out: { _: string[]; [k: string]: string | boolean | string[] } = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=', 2) as [string, string | undefined];
      if (v !== undefined) out[k] = v;
      else if (argv[i + 1] !== undefined && !argv[i + 1]!.startsWith('--')) out[k] = argv[++i]!;
      else out[k] = true;
    } else out._.push(a);
  }
  return out;
}

export async function main(argv: string[]): Promise<number> {
  const args = parse(argv);
  const [cmd, ...rest] = args._;
  const json = Boolean(args.json);
  const str = (k: string) => (typeof args[k] === 'string' ? (args[k] as string) : undefined);
  const print = (v: unknown, text: string) => console.log(json ? JSON.stringify(v, null, 2) : text);

  switch (cmd) {
    case undefined:
    case 'help':
      console.log(HELP);
      return 0;
    case 'get': {
      const [symbol, chain] = rest;
      if (!symbol || !chain) throw new Error('get needs a symbol and a chain, e.g. get USDC base');
      if (!resolveChain(chain)) throw new Error(`Unknown chain "${chain}". Run: canonical-tokens chains`);
      const d = getToken(symbol, chain);
      if (!d) {
        const where = findTokens({ symbol }).map((x) => x.chain.id);
        print(
          null,
          where.length
            ? `The issuer lists no official ${symbol.toUpperCase()} on ${resolveChain(chain)!.name}. Official on: ${where.join(', ')}.`
            : `${symbol.toUpperCase()} is not in this registry. Run: canonical-tokens tokens`,
        );
        return 2;
      }
      print(d, `${d.address}\n${d.name} on ${d.chain.name}${d.tokenId ? `, token id ${d.tokenId}` : ''}\nsource: ${d.source} (checked ${d.checked})`);
      return 0;
    }
    case 'list': {
      const chain = str('chain');
      const symbol = str('symbol');
      const rows = findTokens({ ...(chain ? { chain } : {}), ...(symbol ? { symbol } : {}) });
      print(rows, rows.map(formatDeployment).join('\n') || 'Nothing found.');
      return 0;
    }
    case 'check': {
      const [address] = rest;
      if (!address) throw new Error('check needs an address');
      const chain = str('chain');
      const symbol = str('symbol');
      const r = verifyAddress(address, { ...(chain ? { chain } : {}), ...(symbol ? { symbol } : {}) });
      print(r, formatVerify(r));
      return { official: 0, 'wrong-chain': 2, unknown: 2, lookalike: 3 }[r.status];
    }
    case 'tokens': {
      const t = listTokens();
      print(t, t.map((x) => `${x.symbol.padEnd(5)} ${x.name} by ${x.issuer}, ${x.chains.length} chains\n      ${x.source}`).join('\n'));
      return 0;
    }
    case 'chains': {
      const c = listChains();
      print(c, c.map((x) => `${x.id.padEnd(20)} ${x.name}${x.chainId ? ` (chain id ${x.chainId})` : ''}`).join('\n'));
      return 0;
    }
    default:
      throw new Error(`Unknown command "${cmd}". Run canonical-tokens --help.`);
  }
}
