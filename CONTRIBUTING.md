# Contributing

The registry has one rule: **every address must be listed on the issuer's own website or documentation.** Explorer pages, aggregators, token lists and bridge UIs are not sources, because they are exactly where fake and bridged tokens get mixed in.

To add a token or chain:

1. Add the deployment to `src/data.ts`, copying the address exactly from the issuer's page, and make sure the token's `source` is that page.
2. If the chain is new, add it to `src/chains.ts` (with its EVM chain id when it has one).
3. Run `npm run build && npm test`. The build regenerates `tokens.json`; commit it too.
4. Open a pull request with the issuer link.

You can also just [open an issue](../../issues/new/choose) with the address and the issuer link.

A workflow re-checks every address against its source and on-chain every day and opens an issue if something drifts.
