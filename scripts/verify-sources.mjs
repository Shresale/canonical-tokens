// Re-reads each issuer's page and checks that every address in the registry is still listed.
// Exit 1 when an address is missing from its source; network failures only warn.
import { allDeployments, listTokens } from '../dist/index.js';

const fetchText = async (url) => {
  const res = await fetch(url, { headers: { 'user-agent': 'canonical-tokens-verifier' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
};

// Circle serves a plain Markdown copy of each docs page.
const variants = (url) => (url.includes('developers.circle.com') ? [`${url}.md`, url] : [url]);

let missing = 0;
for (const t of listTokens()) {
  let text;
  for (const u of variants(t.source)) {
    try {
      text = await fetchText(u);
      break;
    } catch (e) {
      console.warn(`::warning::Could not read ${u}: ${e.message}`);
    }
  }
  if (!text) continue;
  const page = text.toLowerCase();
  for (const d of allDeployments().filter((x) => x.symbol === t.symbol)) {
    const needle = d.address.toLowerCase().split('::')[0];
    if (!page.includes(needle)) {
      missing++;
      console.error(`::error::${t.symbol} on ${d.chain.id} (${d.address}) is no longer listed on ${t.source}`);
    }
  }
  console.log(`${t.symbol}: checked against ${t.source}`);
}
process.exit(missing ? 1 : 0);
