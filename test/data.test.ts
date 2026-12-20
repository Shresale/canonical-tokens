import { readFileSync } from 'node:fs';
import { keccak_256 } from '@noble/hashes/sha3.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import { describe, expect, it } from 'vitest';
import { CHAINS, TOKENS, allDeployments, resolveChain } from '../src/index.js';

const checksum = (a: string) => {
  const lower = a.slice(2).toLowerCase();
  const h = bytesToHex(keccak_256(utf8ToBytes(lower)));
  return '0x' + [...lower].map((c, i) => (parseInt(h[i]!, 16) >= 8 ? c.toUpperCase() : c)).join('');
};

describe('registry data', () => {
  it('every deployment points at a known chain', () => {
    for (const t of TOKENS) for (const d of t.deployments) expect(resolveChain(d.chain), `${t.symbol} ${d.chain}`).toBeDefined();
  });

  it('has one deployment per token per chain', () => {
    const seen = new Set<string>();
    for (const d of allDeployments()) {
      const k = `${d.symbol}:${d.chain.id}`;
      expect(seen.has(k), k).toBe(false);
      seen.add(k);
    }
  });

  it('every token has an https source and a check date', () => {
    for (const t of TOKENS) {
      expect(t.source).toMatch(/^https:\/\//);
      expect(t.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('EVM contract addresses are well formed and mixed-case ones pass EIP-55', () => {
    for (const d of allDeployments().filter((x) => x.chain.family === 'evm')) {
      expect(d.address, `${d.symbol} ${d.chain.id}`).toMatch(/^0x[0-9a-fA-F]{40}$/);
      const body = d.address.slice(2);
      if (body !== body.toLowerCase() && body !== body.toUpperCase()) expect(checksum(d.address), `${d.symbol} ${d.chain.id}`).toBe(d.address);
    }
  });

  it('Tron addresses pass their base58check checksum', () => {
    const ALPHA = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    for (const d of allDeployments().filter((x) => x.chain.family === 'tron')) {
      let n = 0n;
      for (const ch of d.address) n = n * 58n + BigInt(ALPHA.indexOf(ch));
      const bytes = Uint8Array.from(Buffer.from(n.toString(16).padStart(50, '0'), 'hex'));
      const payload = bytes.slice(0, 21);
      const check = sha256(sha256(payload)).slice(0, 4);
      expect(bytesToHex(bytes.slice(21)), d.address).toBe(bytesToHex(check));
      expect(payload[0]).toBe(0x41);
    }
  });

  it('Tron and Solana addresses are well formed', () => {
    for (const d of allDeployments()) {
      if (d.chain.family === 'tron') expect(d.address).toMatch(/^T[1-9A-HJ-NP-Za-km-z]{33}$/);
      if (d.chain.family === 'solana') expect(d.address).toMatch(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/);
    }
  });

  it('chain ids and aliases are unique', () => {
    const keys = new Map<string, string>();
    for (const c of CHAINS) {
      for (const k of [c.id, ...(c.aliases ?? []), ...(c.chainId !== undefined ? [String(c.chainId)] : [])]) {
        expect(keys.get(k.toLowerCase()) ?? c.id, k).toBe(c.id);
        keys.set(k.toLowerCase(), c.id);
      }
    }
  });

  it('tokens.json matches the registry', () => {
    const json = JSON.parse(readFileSync(new URL('../tokens.json', import.meta.url), 'utf8'));
    const count = json.tokens.reduce((n: number, t: { deployments: unknown[] }) => n + t.deployments.length, 0);
    expect(count).toBe(allDeployments().length);
  });
});
