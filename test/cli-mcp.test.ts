import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { main } from '../src/cli.js';
import { createServer } from '../src/mcp-server.js';

describe('CLI', () => {
  let out: string[];
  beforeEach(() => {
    out = [];
    vi.spyOn(console, 'log').mockImplementation((s: string) => void out.push(s));
  });
  afterEach(() => vi.restoreAllMocks());

  it('get prints the address first', async () => {
    expect(await main(['get', 'USDC', 'polygon'])).toBe(0);
    expect(out[0]!.split('\n')[0]).toBe('0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359');
  });
  it('get explains when the issuer lists nothing', async () => {
    expect(await main(['get', 'USDT', 'base'])).toBe(2);
    expect(out[0]).toMatch(/lists no official USDT on Base/);
  });
  it('check exits 3 for a fake and prints JSON', async () => {
    expect(await main(['check', '0x833589f0000000000000000000000000000a2913', '--chain', 'base', '--json'])).toBe(3);
    expect(JSON.parse(out[0]!).status).toBe('lookalike');
  });
  it('list, tokens, chains and help work', async () => {
    expect(await main(['list', '--chain', 'tron'])).toBe(0);
    expect(out[0]).toMatch(/TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t/);
    expect(await main(['tokens'])).toBe(0);
    expect(await main(['chains'])).toBe(0);
    expect(await main([])).toBe(0);
  });
  it('rejects bad input', async () => {
    await expect(main(['get', 'USDC', 'narnia'])).rejects.toThrow(/Unknown chain/);
    await expect(main(['nope'])).rejects.toThrow(/Unknown command/);
  });
});

describe('MCP server', () => {
  async function connect() {
    const [a, b] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: 'test', version: '1.0.0' });
    await Promise.all([createServer().connect(a), client.connect(b)]);
    return client;
  }
  const text = (r: any) => (r.content[0] as { text: string }).text;

  it('exposes three read-only tools', async () => {
    const { tools } = await (await connect()).listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(['get_token_address', 'list_tokens', 'verify_token_address']);
    expect(tools.every((t) => t.annotations?.readOnlyHint)).toBe(true);
  });
  it('get_token_address answers and refuses to guess', async () => {
    const c = await connect();
    expect(text(await c.callTool({ name: 'get_token_address', arguments: { symbol: 'USDC', chain: '8453' } }))).toMatch(
      /^Official USDC on Base: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913/,
    );
    expect(text(await c.callTool({ name: 'get_token_address', arguments: { symbol: 'USDT', chain: 'arbitrum' } }))).toMatch(/NO official USDT/);
  });
  it('verify_token_address flags a fake', async () => {
    const c = await connect();
    const r = await c.callTool({ name: 'verify_token_address', arguments: { address: '0x833589f0000000000000000000000000000a2913', chain: 'base' } });
    expect(text(r)).toMatch(/^LOOKALIKE: FAKE/);
  });
  it('list_tokens lists', async () => {
    const c = await connect();
    expect(text(await c.callTool({ name: 'list_tokens', arguments: {} }))).toMatch(/Tokens in the registry/);
  });
});
