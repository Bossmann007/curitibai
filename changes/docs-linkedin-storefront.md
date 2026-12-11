# README storefront: npx first, Portuguese summary, Curitiba banner and a real example

## Changelog

The README is the page people land on from npm and GitHub, so it now starts for a Curitiba audience. Docs only, no code change.

- The npm section no longer says "Not on npm yet": `npx -y curitibai-mcp` and the Claude Desktop and Claude Code configuration are the first quick start; clone and build is the second option. The Node.js requirement is stated plainly (`engines` `>=26.13.1`).
- A short Portuguese summary at the top: what it is, for whom, how to try it, and that the project is independent and unofficial.
- The external capsule-render banner is replaced by a hand-written SVG, `docs/assets/banner.svg` (araucárias, no external font or image, no city mark), linked from the README by its raw GitHub URL so the npm page can show it too.
- A section "Exemplo real" with one `guaira_events` call made over stdio on the local build, dated 2026-12-11, trimmed and labelled as trimmed.

## Goal

Someone who opens the page from a LinkedIn post understands in a few lines what CuritibAI does, how to try it with one command, and that it is not official.

## Changes

`README.md`, `docs/assets/banner.svg`.

## Out of scope

`package.json` (including `engines`), `.nvmrc`, `scripts/check-pack.mjs` and `MAX_PACKED_BYTES`, any code, the MCP Registry listing, an npm publish, `servicos.curitiba.pr.gov.br`. The npm page shows the new README only after the next release.

## Check

`scripts/verify` exit 0; `node scripts/check-pack.mjs` OK, 80 files, packed size reported in the PR; `xmllint --noout docs/assets/banner.svg`.
