import { describe, expect, it } from 'vitest';
import { findTokens, getToken, listChains, listTokens, resolveChain, verifyAddress } from '../src/index.js';

const USDC_BASE = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const USDT_ETH = '0xdac17f958d2ee523a2206206994597c13d831ec7';

describe('resolveChain', () => {
  it.each([
    ['base', 'base'],
    ['Arbitrum One', 'arbitrum'],
    ['arb', 'arbitrum'],
    ['8453', 'base'],
    [42161, 'arbitrum'],
    ['TRC20', 'tron'],
    ['bep20', 'bsc'],
    ['op mainnet', 'optimism'],
    ['world chain', 'world-chain'],
  ])('%s -> %s', (input, id) => expect(resolveChain(input)?.id).toBe(id));
  it('returns undefined for unknown chains', () => expect(resolveChain('narnia')).toBeUndefined());
});

describe('getToken', () => {
  it('finds official addresses by symbol and chain', () => {
    expect(getToken('USDC', 'base')?.address).toBe(USDC_BASE);
    expect(getToken('usdt', 'tron')?.address).toBe('TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t');
    expect(getToken('USD₮', 'ethereum')?.address).toBe(USDT_ETH);
    expect(getToken('XAUT', 'bsc')?.issuer).toBe('Tether');
  });
  it('carries the source', () => {
    expect(getToken('USDC', 'solana')?.source).toBe('https://developers.circle.com/stablecoins/usdc-contract-addresses');
  });
  it('returns undefined where the issuer lists nothing', () => {
    expect(getToken('USDT', 'base')).toBeUndefined();
    expect(getToken('NOPE', 'base')).toBeUndefined();
  });
  it('keeps extra identifiers', () => {
    expect(getToken('USDT', 'tezos')).toMatchObject({ address: 'KT1XnTn74bUtxHfDtBmm2bGZAQfhPbvKWR8o', tokenId: '0' });
    expect(getToken('USDC', 'algorand')?.kind).toBe('asset-id');
  });
});

describe('listing', () => {
  it('lists tokens and chains', () => {
    expect(listTokens().map((t) => t.symbol)).toEqual(['USDC', 'EURC', 'USDT', 'XAUT']);
    expect(listChains().map((c) => c.id)).toContain('tron');
    expect(findTokens({ chain: 'ethereum' }).map((d) => d.symbol).sort()).toEqual(['EURC', 'USDC', 'USDT', 'XAUT']);
    expect(findTokens({ chain: 'narnia' })).toEqual([]);
  });
});

describe('verifyAddress', () => {
  it('confirms an official address, case-insensitively for hex', () => {
    const r = verifyAddress(USDC_BASE.toLowerCase(), { chain: 'base', symbol: 'USDC' });
    expect(r.status).toBe('official');
    expect(r.match?.chain.id).toBe('base');
  });
  it('is case-sensitive for base58', () => {
    expect(verifyAddress('tR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t').status).toBe('unknown');
  });
  it('identifies the token without hints', () => {
    expect(verifyAddress(USDT_ETH).match?.symbol).toBe('USDT');
  });
  it('flags an address used on the wrong chain', () => {
    const r = verifyAddress(USDT_ETH, { chain: 'bsc', symbol: 'USDT' });
    expect(r.status).toBe('wrong-chain');
    expect(r.summary).toMatch(/Tether lists no official USDT on BNB Smart Chain/);
  });
  it('points to the right address when a chain has one', () => {
    const r = verifyAddress(USDC_BASE, { chain: 'arbitrum', symbol: 'USDC' });
    expect(r.status).toBe('wrong-chain');
    expect(r.expected?.address).toBe('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
  });
  it('flags the official address of a different token', () => {
    const r = verifyAddress(USDC_BASE, { chain: 'base', symbol: 'EURC' });
    expect(r.status).toBe('wrong-chain');
    expect(r.summary).toMatch(/official USDC on Base, not EURC/);
  });
  it('catches a fake token that imitates the official address', () => {
    const fake = '0x833589f0000000000000000000000000000a2913';
    const r = verifyAddress(fake, { chain: 'base' });
    expect(r.status).toBe('lookalike');
    expect(r.lookalikes[0]?.deployment.address).toBe(USDC_BASE);
    expect(r.summary).toMatch(/^FAKE/);
  });
  it('gives the official address for an unknown one', () => {
    const r = verifyAddress('0x1234567890123456789012345678901234567890', { chain: 'base', symbol: 'USDC' });
    expect(r.status).toBe('unknown');
    expect(r.summary).toContain(USDC_BASE);
  });
  it('rejects unknown chains', () => {
    expect(() => verifyAddress(USDC_BASE, { chain: 'narnia' })).toThrow(/Unknown chain/);
  });
});
