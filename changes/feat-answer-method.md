# Server instructions say how to answer

## Changelog

The server instructions now end with an answer method: one plain line that answers the question first, then, if the
client can show rich content, a small card in plain text or Markdown (never HTML, with no links, images or markup copied
from the result): title, key value, up to 3 short blocks, footer "Fonte: <source> · não oficial". Recipes cover
weather (the summary as given and min-max °C, rain only if the summary says it), bus (next scheduled departure and stop,
timetable, not real time), city service (what to do now, what to bring, where to go) and health or danger (Polícia Militar 190, SAMU 192, Bombeiros 193, Defesa
Civil 199 and CVV 188 first). Only data from the tool result is used, apart from those numbers; a missing part is said
to be not available, never guessed.

## Goal

Short, consistent answers from any MCP client, without a card per tool.

## Changes

`src/server.ts`: one static sentence group appended to the instructions, after the existing safety line.

## Out of scope

MCP Apps cards for other tools; tool descriptions.

## Check

`test/answerMethod.test.ts`: the instructions end with the unchanged safety line followed by each answer-method
sentence, exactly, and each emergency number is next to its service.
