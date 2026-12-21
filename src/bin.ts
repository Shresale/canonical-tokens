#!/usr/bin/env node
const argv = process.argv.slice(2);

if (argv[0] === 'mcp') {
  // `canonical-tokens mcp` starts the stdio MCP server (same as the canonical-tokens-mcp binary).
  await import('./mcp.js');
} else {
  const { main } = await import('./cli.js');
  main(argv).then(
    (code) => process.exit(code),
    (err: Error) => {
      console.error(`canonical-tokens: ${err.message}`);
      process.exit(1);
    },
  );
}
