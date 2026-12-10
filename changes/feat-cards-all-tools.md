# One shared MCP Apps view, used only by weather_forecast for now

## Changelog

The MCP Apps card moves to one shared view, `ui://curitibai/card`, used only by `weather_forecast` for now. It draws a
result only when its keys and types match its one layout (the forecast), and nothing otherwise. New look: one card with
a header, the first period's INMET summary, one tile per period (the current or next one, from `fetched_at` in
Curitiba time, brighter), a row per later day, a footer with the day's temperature range and the source, and `license_note`. Icons
come from a fixed set chosen by fixed words in the summary. The view draws nothing when a text is over 2,000
characters, a date, period or `fetched_at` over 40, `source_url` over 200, `license_note` over 800, more than 5 days,
more than 4 periods in a day, or no day at all. Humidity, wind and sunrise/sunset stay in the text output only.

## Goal

One view that later tools can reuse, with size caps, before any other tool gets a card.

## Changes

`src/tools/card.ts` (renamed from `weatherForecastCard.ts`): resource name and URI, caps, new layout and CSS.

## Out of scope

Cards for other tools (next pull requests, one category each).

## Check

`test/card.test.ts`: rendered tree pinned for days 3 and 5, every tool's sample result drawn only by its own layout,
the caps, the current period from `fetched_at`, icons only from the fixed set, and the phrase rule for tools with
`_meta`.
