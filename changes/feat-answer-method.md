# Server instructions say how to answer

## Changelog

The server instructions now end with an answer method: one plain line that answers the question first, then, if the
client can show rich content, a small card (title, key value, up to 3 short blocks, footer "Fonte: <source> · não
oficial"). They add a short recipe for weather, bus, city service and health or danger questions (emergency numbers
SAMU 192, Bombeiros 193 and CVV 188 first), and say to use only data from the tool result.

## Goal

Short, consistent answers from any MCP client, without a card per tool.

## Changes

`src/server.ts`: one static sentence group appended to the instructions.

## Out of scope

MCP Apps cards for other tools; tool descriptions.

## Check

`test/answerMethod.test.ts`: the instructions hold "How to answer", each recipe, the three emergency numbers, the
data-only line and the existing safety line.
