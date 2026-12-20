/**
 * Official token deployments, copied from each issuer's own documentation.
 * Every token lists its source. Do not add a deployment the issuer does not list.
 */
export interface DeploymentData {
  chain: string;
  address: string;
  /** Extra identifier needed on some chains (e.g. a token id). */
  tokenId?: string;
  /** Kind of identifier when it is not a contract address. */
  kind?: 'contract' | 'asset-id' | 'denom' | 'jetton' | 'account' | 'type' | 'issued-currency';
  note?: string;
}

export interface TokenData {
  symbol: string;
  name: string;
  issuer: string;
  /** Issuer page that lists these deployments. */
  source: string;
  /** Date the deployments were last checked against the source (YYYY-MM-DD). */
  checked: string;
  deployments: DeploymentData[];
}

const CIRCLE_USDC = 'https://developers.circle.com/stablecoins/usdc-contract-addresses';
const CIRCLE_EURC = 'https://developers.circle.com/stablecoins/eurc-contract-addresses';
const TETHER = 'https://tether.to/en/supported-protocols/';

export const TOKENS: TokenData[] = [
  {
    symbol: 'USDC',
    name: 'USD Coin',
    issuer: 'Circle',
    source: CIRCLE_USDC,
    checked: '2026-12-20',
    deployments: [
      { chain: 'algorand', address: '31566704', kind: 'asset-id' },
      { chain: 'aptos', address: '0xbae207659db88bea0cbead6da0ed00aac12edcdda169e591cd41c94180b46f3b' },
      { chain: 'arbitrum', address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' },
      { chain: 'arc', address: '0x3600000000000000000000000000000000000000' },
      { chain: 'avalanche', address: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E' },
      { chain: 'base', address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' },
      { chain: 'codex', address: '0xd996633a415985DBd7D6D12f4A4343E31f5037cf' },
      { chain: 'celo', address: '0xcebA9300f2b948710d2653dD7B07f33A8B32118C' },
      { chain: 'cronos', address: '0x3D7F2C478aAfdB65542BCB44bCeeC05849999d2D' },
      { chain: 'edge', address: '0x98d2919b9A214E6Fa5384AC81E6864bA686Ad74c' },
      { chain: 'ethereum', address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' },
      { chain: 'hedera', address: '0.0.456858', kind: 'account' },
      { chain: 'hyperevm', address: '0xb88339CB7199b77E23DB6E890353E22632Ba630f' },
      { chain: 'injective', address: '0xa00C59fF5a080D2b954d0c75e46E22a0c371235a' },
      { chain: 'ink', address: '0x2D270e6886d130D724215A266106e6832161EAEd' },
      { chain: 'linea', address: '0x176211869cA2b568f2A7D4EE941E073a821EE1ff' },
      { chain: 'monad', address: '0x754704Bc059F8C67012fEd69BC8A327a5aafb603' },
      { chain: 'morph', address: '0xCfb1186F4e93D60E60a8bDd997427D1F33bc372B' },
      { chain: 'near', address: '17208628f84f5d6ad33f0da3bbbeb27ffcb398eac501a31bd6ad2011e36133a1', kind: 'account' },
      { chain: 'noble', address: 'uusdc', kind: 'denom' },
      { chain: 'optimism', address: '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85' },
      { chain: 'pharos', address: '0xC879C018dB60520F4355C26eD1a6D572cdAC1815' },
      { chain: 'plasma', address: '0x2d661C89D812261039AF9764eceaAee884f5F67F' },
      { chain: 'plume', address: '0x222365EF19F7947e5484218551B56bb3965Aa7aF' },
      { chain: 'polkadot-asset-hub', address: '1337', kind: 'asset-id' },
      { chain: 'polygon', address: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359' },
      { chain: 'sei', address: '0xe15fC38F6D8c56aF07bbCBe3BAf5708A2Bf42392' },
      { chain: 'solana', address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' },
      { chain: 'sonic', address: '0x29219dd400f2Bf60E5a23d13Be72B486D4038894' },
      { chain: 'starknet', address: '0x033068F6539f8e6e6b131e6B2B814e6c34A5224bC66947c47DaB9dFeE93b35fb' },
      { chain: 'stellar', address: 'USDC-GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN', kind: 'issued-currency' },
      { chain: 'sui', address: '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC', kind: 'type' },
      { chain: 'unichain', address: '0x078D782b760474a361dDA0AF3839290b0EF57AD6' },
      { chain: 'world-chain', address: '0x79A02482A880bCE3F13e09Da970dC34db4CD24d1', note: 'Circle lists this address in non-checksummed letter case; this is the EIP-55 form of the same address.' },
      { chain: 'x-layer', address: '0xB6CEceAB302E2E4948951eE7843FC24E92933061' },
      { chain: 'xdc', address: '0xfA2958CB79b0491CC627c1557F441eF849Ca8eb1' },
      { chain: 'xrpl', address: '5553444300000000000000000000000000000000.rGm7WCVp9gb4jZHWTEtGUr4dd74z2XuWhE', kind: 'issued-currency' },
      { chain: 'zksync', address: '0x1d17CBcF0D6D143135aE902365D2E5e2A16538D4' },
    ],
  },
  {
    symbol: 'EURC',
    name: 'Euro Coin',
    issuer: 'Circle',
    source: CIRCLE_EURC,
    checked: '2026-12-20',
    deployments: [
      { chain: 'arc', address: '0xbEf5f6d51CB62b58e6A8f77868681825C6fe21c1' },
      { chain: 'avalanche', address: '0xC891EB4cbdEFf6e073e859e987815Ed1505c2ACD' },
      { chain: 'base', address: '0x60a3E35Cc302bFA44Cb288Bc5a4F316Fdb1adb42' },
      { chain: 'cronos', address: '0xA6dE01a2d62C6B5f3525d768f34d276652C554c8' },
      { chain: 'ethereum', address: '0x1aBaEA1f7C830bD89Acc67eC4af516284b1bC33c' },
      { chain: 'ink', address: '0x7956dB5b0e49d12CF9f1216BBb8f60e2D719A63f' },
      { chain: 'plasma', address: '0x3EE196E78d4d4248b849B8E1C7F44C5457FAFD2C' },
      { chain: 'solana', address: 'HzwqbKZw8HxMN6bF2yFZNrht3c2iXXzpKcFu7uBEDKtr' },
      { chain: 'stellar', address: 'EURC-GDHU6WRG4IEQXM5NZ4BMPKOXHW76MZM4Y2IEMFDVXBSDP6SJY4ITNPP2', kind: 'issued-currency' },
      { chain: 'world-chain', address: '0x1C60ba0A0eD1019e8Eb035E6daF4155A5cE2380B' },
    ],
  },
  {
    symbol: 'USDT',
    name: 'Tether USD (USD₮)',
    issuer: 'Tether',
    source: TETHER,
    checked: '2026-12-20',
    deployments: [
      { chain: 'ethereum', address: '0xdac17f958d2ee523a2206206994597c13d831ec7' },
      { chain: 'avalanche', address: '0x9702230a8ea53601f5cd2dc00fdbc13d4df4a8c7' },
      { chain: 'kava', address: '0x919C1c267BC06a7039e03fcc2eF738525769109c', note: 'Listed by Tether as "Cosmos (via Kava)".' },
      { chain: 'celo', address: '0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e' },
      { chain: 'kaia', address: '0xd077a400968890eacc75cdc901f0356c943e4fdb' },
      { chain: 'tron', address: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t' },
      { chain: 'solana', address: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB' },
      { chain: 'near', address: 'usdt.tether-token.near', kind: 'account' },
      { chain: 'ton', address: 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs', kind: 'jetton' },
      { chain: 'aptos', address: '0xf73e887a8754f540ee6e1a93bdc6dde2af69fc7ca5de32013e89dd44244473cb', note: 'Fungible asset address.' },
      { chain: 'polkadot-asset-hub', address: '1984', kind: 'asset-id' },
      { chain: 'tezos', address: 'KT1XnTn74bUtxHfDtBmm2bGZAQfhPbvKWR8o', tokenId: '0' },
      { chain: 'liquid', address: 'ce091c998b83c78bb71a632313ba3760f1763d9cfcffae02258ffa9865a37bd2', kind: 'asset-id' },
    ],
  },
  {
    symbol: 'XAUT',
    name: 'Tether Gold (XAU₮)',
    issuer: 'Tether',
    source: TETHER,
    checked: '2026-12-20',
    deployments: [
      { chain: 'ethereum', address: '0x68749665FF8D2d112Fa859AA293F07A622782F38' },
      { chain: 'bsc', address: '0x21cAef8A43163Eea865baeE23b9C2E327696A3bf' },
    ],
  },
];
