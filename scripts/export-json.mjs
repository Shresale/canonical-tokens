// Writes tokens.json from the compiled registry so any language can use the data.
import { writeFileSync } from 'node:fs';
import { allDeployments, listTokens } from '../dist/index.js';

const data = {
  tokens: listTokens().map(({ chains, ...t }) => ({
    ...t,
    deployments: allDeployments()
      .filter((d) => d.symbol === t.symbol)
      .map((d) => ({
        chain: d.chain.id,
        chainName: d.chain.name,
        ...(d.chain.chainId !== undefined ? { chainId: d.chain.chainId } : {}),
        address: d.address,
        kind: d.kind,
        ...(d.tokenId ? { tokenId: d.tokenId } : {}),
        ...(d.note ? { note: d.note } : {}),
      })),
  })),
};
writeFileSync(new URL('../tokens.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
