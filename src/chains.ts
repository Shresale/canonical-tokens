export type ChainFamily = 'evm' | 'solana' | 'tron' | 'other';

export interface Chain {
  /** Stable identifier used in this registry, e.g. `base`, `tron`. */
  id: string;
  name: string;
  family: ChainFamily;
  /** EVM chain id, when the chain is EVM-compatible and the id is well established. */
  chainId?: number;
  /** Other names people and tools use for this chain. Matched case-insensitively. */
  aliases?: string[];
}

export const CHAINS: Chain[] = [
  { id: 'ethereum', name: 'Ethereum', family: 'evm', chainId: 1, aliases: ['eth', 'mainnet', 'ethereum mainnet', 'erc20', 'erc-20'] },
  { id: 'arbitrum', name: 'Arbitrum One', family: 'evm', chainId: 42161, aliases: ['arb', 'arbitrum one', 'arb1'] },
  { id: 'avalanche', name: 'Avalanche C-Chain', family: 'evm', chainId: 43114, aliases: ['avax', 'avalanche c-chain', 'c-chain'] },
  { id: 'base', name: 'Base', family: 'evm', chainId: 8453 },
  { id: 'bsc', name: 'BNB Smart Chain', family: 'evm', chainId: 56, aliases: ['bnb', 'bnb chain', 'bnb smart chain', 'bep20', 'bep-20', 'binance smart chain'] },
  { id: 'celo', name: 'Celo', family: 'evm', chainId: 42220 },
  { id: 'cronos', name: 'Cronos', family: 'evm', chainId: 25 },
  { id: 'hyperevm', name: 'HyperEVM', family: 'evm', chainId: 999, aliases: ['hyperliquid evm', 'hyperliquid'] },
  { id: 'ink', name: 'Ink', family: 'evm', chainId: 57073 },
  { id: 'kaia', name: 'Kaia', family: 'evm', chainId: 8217, aliases: ['klaytn'] },
  { id: 'kava', name: 'Kava EVM', family: 'evm', chainId: 2222, aliases: ['kava evm', 'cosmos (via kava)'] },
  { id: 'linea', name: 'Linea', family: 'evm', chainId: 59144 },
  { id: 'monad', name: 'Monad', family: 'evm', chainId: 143 },
  { id: 'optimism', name: 'OP Mainnet', family: 'evm', chainId: 10, aliases: ['op', 'op mainnet', 'optimism mainnet'] },
  { id: 'polygon', name: 'Polygon PoS', family: 'evm', chainId: 137, aliases: ['matic', 'polygon pos', 'pol'] },
  { id: 'sei', name: 'Sei', family: 'evm', chainId: 1329, aliases: ['sei evm'] },
  { id: 'sonic', name: 'Sonic', family: 'evm', chainId: 146 },
  { id: 'unichain', name: 'Unichain', family: 'evm', chainId: 130 },
  { id: 'world-chain', name: 'World Chain', family: 'evm', chainId: 480, aliases: ['worldchain', 'world'] },
  { id: 'x-layer', name: 'X Layer', family: 'evm', chainId: 196, aliases: ['xlayer', 'okx x layer'] },
  { id: 'xdc', name: 'XDC Network', family: 'evm', chainId: 50, aliases: ['xdc network'] },
  { id: 'zksync', name: 'ZKsync Era', family: 'evm', chainId: 324, aliases: ['zksync era', 'zk sync'] },
  // EVM chains whose chain id is not recorded here yet.
  { id: 'arc', name: 'Arc', family: 'evm' },
  { id: 'codex', name: 'Codex', family: 'evm' },
  { id: 'edge', name: 'EDGE', family: 'evm' },
  { id: 'injective', name: 'Injective', family: 'evm', aliases: ['injective evm'] },
  { id: 'morph', name: 'Morph', family: 'evm' },
  { id: 'pharos', name: 'Pharos', family: 'evm' },
  { id: 'plasma', name: 'Plasma', family: 'evm' },
  { id: 'plume', name: 'Plume', family: 'evm' },
  // Non-EVM chains.
  { id: 'solana', name: 'Solana', family: 'solana', aliases: ['sol', 'spl'] },
  { id: 'tron', name: 'Tron', family: 'tron', aliases: ['trx', 'trc20', 'trc-20'] },
  { id: 'algorand', name: 'Algorand', family: 'other', aliases: ['algo'] },
  { id: 'aptos', name: 'Aptos', family: 'other', aliases: ['apt'] },
  { id: 'hedera', name: 'Hedera', family: 'other', aliases: ['hbar'] },
  { id: 'liquid', name: 'Liquid Network', family: 'other', aliases: ['liquid network', 'l-btc'] },
  { id: 'near', name: 'NEAR', family: 'other' },
  { id: 'noble', name: 'Noble', family: 'other' },
  { id: 'polkadot-asset-hub', name: 'Polkadot Asset Hub', family: 'other', aliases: ['polkadot', 'asset hub', 'polkadot assethub', 'dot'] },
  { id: 'starknet', name: 'Starknet', family: 'other', aliases: ['strk'] },
  { id: 'stellar', name: 'Stellar', family: 'other', aliases: ['xlm'] },
  { id: 'sui', name: 'Sui', family: 'other' },
  { id: 'tezos', name: 'Tezos', family: 'other', aliases: ['xtz'] },
  { id: 'ton', name: 'TON', family: 'other', aliases: ['the open network', 'jetton'] },
  { id: 'xrpl', name: 'XRP Ledger', family: 'other', aliases: ['xrp', 'xrp ledger', 'ripple'] },
];

const norm = (s: string) => s.trim().toLowerCase().replace(/[\s_]+/g, ' ');
const INDEX = new Map<string, Chain>();
for (const c of CHAINS) {
  for (const key of [c.id, c.name, c.id.replace(/-/g, ' '), ...(c.aliases ?? [])]) INDEX.set(norm(key), c);
  if (c.chainId !== undefined) INDEX.set(String(c.chainId), c);
}

/** Resolve a chain from its id, name, alias (`arb`, `bep20`, `trc20`, ...) or EVM chain id. */
export function resolveChain(input: string | number): Chain | undefined {
  return INDEX.get(norm(String(input)));
}
