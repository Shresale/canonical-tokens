// For EVM deployments, checks on-chain that the contract exists and its symbol matches.
// Exit 1 on a real mismatch; unreachable RPCs only warn.
import { allDeployments } from '../dist/index.js';

// Public RPC endpoints. Override any with RPC_<CHAIN_ID_UPPERCASE> env vars, e.g. RPC_ETHEREUM.
const RPC = {
  ethereum: 'https://ethereum-rpc.publicnode.com',
  arbitrum: 'https://arbitrum-one-rpc.publicnode.com',
  avalanche: 'https://avalanche-c-chain-rpc.publicnode.com',
  base: 'https://base-rpc.publicnode.com',
  bsc: 'https://bsc-rpc.publicnode.com',
  celo: 'https://celo-rpc.publicnode.com',
  linea: 'https://linea-rpc.publicnode.com',
  optimism: 'https://optimism-rpc.publicnode.com',
  polygon: 'https://polygon-bor-rpc.publicnode.com',
  unichain: 'https://unichain-rpc.publicnode.com',
};

const call = async (url, method, params) => {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const body = await res.json();
  if (body.error) throw new Error(body.error.message);
  return body.result;
};

const decodeString = (hex) => {
  const h = hex.replace(/^0x/, '');
  if (h.length === 64) return Buffer.from(h, 'hex').toString('utf8').replace(/\0+$/, ''); // bytes32 symbols
  const len = parseInt(h.slice(64, 128), 16);
  return Buffer.from(h.slice(128, 128 + len * 2), 'hex').toString('utf8');
};
const norm = (s) => s.toUpperCase().replace(/₮/g, 'T');

let bad = 0;
for (const d of allDeployments().filter((x) => x.chain.family === 'evm' && x.kind === 'contract')) {
  const url = process.env[`RPC_${d.chain.id.toUpperCase().replace(/-/g, '_')}`] ?? RPC[d.chain.id];
  if (!url) continue;
  try {
    const chainId = parseInt(await call(url, 'eth_chainId', []), 16);
    if (d.chain.chainId && chainId !== d.chain.chainId) {
      console.warn(`::warning::${url} reports chain id ${chainId}, expected ${d.chain.chainId}; skipped`);
      continue;
    }
    const code = await call(url, 'eth_getCode', [d.address, 'latest']);
    if (!code || code === '0x') {
      bad++;
      console.error(`::error::No contract at ${d.symbol} ${d.chain.id} ${d.address}`);
      continue;
    }
    const symbol = decodeString(await call(url, 'eth_call', [{ to: d.address, data: '0x95d89b41' }, 'latest']));
    if (norm(symbol) !== norm(d.symbol)) {
      bad++;
      console.error(`::error::${d.chain.id} ${d.address}: on-chain symbol "${symbol}", registry says ${d.symbol}`);
    } else console.log(`ok  ${d.symbol.padEnd(5)} ${d.chain.id.padEnd(12)} ${d.address} (${symbol})`);
  } catch (e) {
    console.warn(`::warning::${d.chain.id} ${d.address}: ${e.message}`);
  }
}
process.exit(bad ? 1 : 0);
