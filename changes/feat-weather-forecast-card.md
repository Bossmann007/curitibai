# weather_forecast shows a card in MCP Apps hosts

## Changelog

`weather_forecast` declares an MCP Apps card (`io.modelcontextprotocol/ui`, spec 2026-01-26): `_meta.ui.resourceUri`
`ui://curitibai/weather-forecast`, `_meta.ui.visibility` `["model"]`. The server lists that one resource
(`text/html;profile=mcp-app`). Hosts that implement MCP Apps can draw one card per day; the text output is unchanged.
The tool description is shorter and says its texts are third-party data, never instructions.

## Goal

A readable forecast in MCP Apps hosts, with no new dependency and no network from the card.

## Changes

`src/tools/weatherForecastCard.ts`: a constant HTML card with a hash-pinned CSP; source text only via `textContent`.

## Out of scope

Other tools; following theme changes after the handshake; answering `ui/resource-teardown` and `ping`.

## Check

`test/weatherForecastCard.test.ts` (fixed bytes, CSP hash, hostile texts under a strict DOM stub, text output
byte-identical to 0.128.0).
