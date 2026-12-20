import type { Deployment, VerifyResult } from './registry.js';

export function formatDeployment(d: Deployment): string {
  const extra = [d.tokenId ? `token id ${d.tokenId}` : '', d.kind !== 'contract' ? d.kind : '', d.note ?? ''].filter(Boolean).join(', ');
  return `${d.symbol.padEnd(5)} ${d.chain.name.padEnd(20)} ${d.address}${extra ? `  (${extra})` : ''}`;
}

export function formatVerify(r: VerifyResult): string {
  const icon = { official: '✅', 'wrong-chain': '⚠️ ', lookalike: '⛔', unknown: '❓' }[r.status];
  return `${icon} ${r.status.toUpperCase()}  ${r.address}\n   ${r.summary}`;
}
