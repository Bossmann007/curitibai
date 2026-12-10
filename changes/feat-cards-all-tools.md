# One shared MCP Apps view for tool cards

## Changelog

The MCP Apps card moves to one shared view, `ui://curitibai/card`. It draws only a result whose keys and types match its
one layout (the forecast) and nothing otherwise. Only `weather_forecast` uses it, with the same rendered card. The view now
draws nothing for a result with a text over 2,000 characters, more than 5 days or 4 periods, instead of showing it.

## Goal

One view that later tools can reuse, with size caps, before any other tool gets a card.

## Changes

`src/tools/card.ts` (renamed from `weatherForecastCard.ts`), the resource name and URI, field and array caps.

## Out of scope

Cards for other tools (next pull requests, one category each).

## Check

`test/card.test.ts`: rendered tree identical to the #189 card for days 3 and 5, every tool's sample result drawn only by its
own layout, the caps, and the phrase-or-exemption rule for tools with `_meta`.
