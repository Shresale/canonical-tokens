import { CHAINS, resolveChain, type Chain } from './chains.js';
import { TOKENS, type DeploymentData, type TokenData } from './data.js';

export interface Deployment {
  symbol: string;
  name: string;
  issuer: string;
  chain: Chain;
  address: string;
  tokenId?: string;
  kind: NonNullable<DeploymentData['kind']>;
  note?: string;
  /** Issuer page that lists this deployment. */
  source: string;
  /** Date this deployment was last checked against the source. */
  checked: string;
}

export type VerifyStatus = 'official' | 'wrong-chain' | 'lookalike' | 'unknown';

export interface Lookalike {
  deployment: Deployment;
  prefix: number;
  suffix: number;
}

export interface VerifyResult {
  address: string;
  status: VerifyStatus;
  /** Plain-English explanation for a user or an AI agent. */
  summary: string;
  /** The official deployment this address is, when it is one. */
  match?: Deployment;
  /** Same address, official on another chain (status `wrong-chain`). */
  otherChains: Deployment[];
  /** Official addresses this one imitates (status `lookalike`). */
  lookalikes: Lookalike[];
  /** Official address for the expected symbol on the given chain, if any. */
  expected?: Deployment;
}

const isHex = (a: string) => /^0x[0-9a-fA-F]+(::.*)?$/.test(a);
/** Hex identifiers compare case-insensitively; everything else is exact. */
export const keyOf = (a: string) => (isHex(a.trim()) ? a.trim().toLowerCase() : a.trim());

function toDeployment(t: TokenData, d: DeploymentData): Deployment {
  const chain = resolveChain(d.chain);
  if (!chain) throw new Error(`Unknown chain "${d.chain}" in token data for ${t.symbol}`);
  return {
    symbol: t.symbol,
    name: t.name,
    issuer: t.issuer,
    chain,
    address: d.address,
    ...(d.tokenId ? { tokenId: d.tokenId } : {}),
    kind: d.kind ?? 'contract',
    ...(d.note ? { note: d.note } : {}),
    source: t.source,
    checked: t.checked,
  };
}

const ALL: Deployment[] = TOKENS.flatMap((t) => t.deployments.map((d) => toDeployment(t, d)));
const BY_ADDRESS = new Map<string, Deployment[]>();
for (const d of ALL) BY_ADDRESS.set(keyOf(d.address), [...(BY_ADDRESS.get(keyOf(d.address)) ?? []), d]);

const SYMBOL_ALIASES: Record<string, string> = { 'USD₮': 'USDT', USDT0: 'USDT', 'XAU₮': 'XAUT', TETHER: 'USDT', 'USD COIN': 'USDC' };
const normSymbol = (s: string) => {
  const u = s.trim().toUpperCase();
  return SYMBOL_ALIASES[u] ?? u;
};

/** Every official deployment in the registry. */
export function allDeployments(): Deployment[] {
  return [...ALL];
}

/** Token symbols in the registry with issuer and source. */
export function listTokens(): { symbol: string; name: string; issuer: string; source: string; checked: string; chains: string[] }[] {
  return TOKENS.map((t) => ({
    symbol: t.symbol,
    name: t.name,
    issuer: t.issuer,
    source: t.source,
    checked: t.checked,
    chains: t.deployments.map((d) => d.chain),
  }));
}

/** Chains that have at least one official deployment. */
export function listChains(): Chain[] {
  const used = new Set(ALL.map((d) => d.chain.id));
  return CHAINS.filter((c) => used.has(c.id));
}

/** Official deployments, optionally filtered by symbol and/or chain. */
export function findTokens(filter: { symbol?: string; chain?: string | number } = {}): Deployment[] {
  const sym = filter.symbol ? normSymbol(filter.symbol) : undefined;
  let chainId: string | undefined;
  if (filter.chain !== undefined) {
    const c = resolveChain(filter.chain);
    if (!c) return [];
    chainId = c.id;
  }
  return ALL.filter((d) => (!sym || d.symbol === sym) && (!chainId || d.chain.id === chainId));
}

/** The official address of `symbol` on `chain`, or `undefined` when the issuer lists none. */
export function getToken(symbol: string, chain: string | number): Deployment | undefined {
  return findTokens({ symbol, chain })[0];
}

function compare(a: string, b: string): { prefix: number; suffix: number } {
  const x = keyOf(a).replace(/^0x/, '');
  const y = keyOf(b).replace(/^0x/, '');
  let prefix = 0;
  while (prefix < x.length && prefix < y.length && x[prefix] === y[prefix]) prefix++;
  let suffix = 0;
  while (suffix < x.length - prefix && suffix < y.length - prefix && x[x.length - 1 - suffix] === y[y.length - 1 - suffix]) suffix++;
  return { prefix, suffix };
}

/**
 * Check whether an address is an official token deployment.
 * Pass `chain` (and ideally `symbol`) to also catch addresses that are official
 * only on another chain, and fake tokens that imitate the official address.
 */
export function verifyAddress(address: string, opts: { chain?: string | number; symbol?: string } = {}): VerifyResult {
  const a = address.trim();
  const chain = opts.chain !== undefined ? resolveChain(opts.chain) : undefined;
  if (opts.chain !== undefined && !chain) {
    throw new Error(`Unknown chain "${opts.chain}". Known chains: ${listChains().map((c) => c.id).join(', ')}`);
  }
  const sym = opts.symbol ? normSymbol(opts.symbol) : undefined;
  const hits = BY_ADDRESS.get(keyOf(a)) ?? [];
  const expected = chain && sym ? getToken(sym, chain.id) : undefined;
  const issuerOf = sym ? TOKENS.find((t) => t.symbol === sym)?.issuer : undefined;
  const noneListed =
    chain && sym && !expected && issuerOf
      ? ` ${issuerOf} lists no official ${sym} on ${chain.name}; any ${sym} there is bridged or unofficial.`
      : '';

  const onChain = hits.filter((d) => !chain || d.chain.id === chain.id);
  const match = onChain.find((d) => !sym || d.symbol === sym) ?? (sym ? undefined : onChain[0]);
  if (match) {
    return {
      address: a,
      status: 'official',
      summary: `Official ${match.symbol} (${match.name}) on ${match.chain.name}, as listed by ${match.issuer}: ${match.source}`,
      match,
      otherChains: [],
      lookalikes: [],
      ...(expected ? { expected } : {}),
    };
  }
  if (onChain.length && sym) {
    const d = onChain[0]!;
    return {
      address: a,
      status: 'wrong-chain',
      summary: `This is the official ${d.symbol} on ${d.chain.name}, not ${sym}.${expected ? ` Official ${sym} there is ${expected.address}.` : ''}`,
      otherChains: onChain,
      lookalikes: [],
      ...(expected ? { expected } : {}),
    };
  }
  if (hits.length) {
    const names = hits.map((d) => `${d.symbol} on ${d.chain.name}`).join(', ');
    return {
      address: a,
      status: 'wrong-chain',
      summary: `This address is official only on other chains (${names}), not on ${chain!.name}.${
        expected ? ` Official ${expected.symbol} on ${chain!.name} is ${expected.address}.` : ' Do not assume the same address on another chain.'
      }${noneListed}`,
      otherChains: hits,
      lookalikes: [],
      ...(expected ? { expected } : {}),
    };
  }

  // Not official anywhere: does it imitate an official address?
  const pool = findTokens({ ...(sym ? { symbol: sym } : {}), ...(chain ? { chain: chain.id } : {}) });
  const lookalikes = pool
    .map((d) => ({ deployment: d, ...compare(a, d.address) }))
    .filter((l) => l.prefix >= 3 && l.suffix >= 3)
    .sort((p, q) => q.prefix + q.suffix - (p.prefix + p.suffix));
  if (lookalikes.length) {
    const l = lookalikes[0]!;
    return {
      address: a,
      status: 'lookalike',
      summary: `FAKE: imitates official ${l.deployment.symbol} on ${l.deployment.chain.name} (${l.deployment.address}); the first ${l.prefix} and last ${l.suffix} characters match but it is a different address.`,
      otherChains: [],
      lookalikes,
      ...(expected ? { expected } : {}),
    };
  }
  return {
    address: a,
    status: 'unknown',
    summary: expected
      ? `Not the official ${expected.symbol} on ${expected.chain.name}. The official address is ${expected.address} (source: ${expected.source}).`
      : `Not an official address of any token in this registry. It may be a bridged or unofficial version, or a scam.${noneListed}`,
    otherChains: [],
    lookalikes: [],
    ...(expected ? { expected } : {}),
  };
}
