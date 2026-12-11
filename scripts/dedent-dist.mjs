#!/usr/bin/env node
// Halves the 4-space indentation tsc writes in dist/*.js (part of `npm run build`), to keep the packed size under
// MAX_PACKED_BYTES. Lines inside a multi-line string, template or regular expression are left as they are, and the
// build fails unless the rewritten file prints to the same syntax tree as the original (comments aside).
// Usage: node scripts/dedent-dist.mjs [dir]   (default dist)
import { readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const printer = ts.createPrinter({ removeComments: true });
const parse = (name, text) => ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);

function multiLineLiterals(sf, text) {
  const ranges = [];
  const visit = (node) => {
    const literal =
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateExpression(node) ||
      node.kind === ts.SyntaxKind.RegularExpressionLiteral;
    if (literal && text.slice(node.getStart(sf), node.getEnd()).includes("\n")) ranges.push([node.getStart(sf), node.getEnd()]);
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return ranges;
}

export function dedent(text, name = "file.js", { protect = true } = {}) {
  const ranges = protect ? multiLineLiterals(parse(name, text), text) : [];
  let pos = 0;
  const out = text.split("\n").map((line) => {
    const inside = ranges.some(([a, b]) => pos > a && pos < b);
    pos += line.length + 1;
    return inside ? line : line.replace(/^ +/, (m) => " ".repeat(m.length >> 1));
  });
  const next = out.join("\n");
  if (printer.printFile(parse(name, next)) !== printer.printFile(parse(name, text))) {
    throw new Error(`dedent-dist: ${name} would change meaning; left unbuilt`);
  }
  return next;
}

const jsFiles = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? jsFiles(p) : f.endsWith(".js") ? [p] : [];
  });

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = jsFiles(process.argv[2] ?? "dist");
  for (const f of files) writeFileSync(f, dedent(readFileSync(f, "utf8"), f));
  console.log(`dedent-dist: ${files.length} files`);
}
