import { describe, expect, it } from "vitest";
import { dedent } from "../scripts/dedent-dist.mjs";

describe("dedent-dist", () => {
  it("halves code indentation and keeps the text of multi-line templates and continued strings", () => {
    const src = [
      "export function f() {",
      "    const t = `a",
      "        b ${1}",
      "    c`;",
      "    const s = \"x\\",
      "    y\";",
      "    return [t, s];",
      "}",
      "",
    ].join("\n");
    const out = dedent(src);
    expect(out).toContain("\n  const t = `a\n        b ${1}\n    c`;");
    expect(out).toContain("\n  const s = \"x\\\n    y\";");
    expect(out).toContain("\n  return [t, s];");
    expect(new Function(`${out.replace("export ", "")}; return f();`)()).toEqual(new Function(`${src.replace("export ", "")}; return f();`)());
  });

  it("refuses a rewrite that would change a literal", () => {
    const src = "const t = `a\n    b`;\n";
    expect(() => dedent(src, "t.js", { protect: false })).toThrow(/would change meaning/);
  });
});
