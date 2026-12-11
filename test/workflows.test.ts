import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { NIGHTLY_RUN_UTC } from "../src/sources/publishedData.js";
import { FUEL_RUN_UTC } from "../src/tools/fuelPrices.js";

const DIR = new URL("../.github/workflows/", import.meta.url);
const workflows = readdirSync(DIR)
  .filter((f) => /\.ya?ml$/.test(f))
  .map((f) => ({ name: f, text: readFileSync(new URL(f, DIR), "utf8") }));
const collect = readFileSync(new URL("collect.yml", DIR), "utf8");
const publish = readFileSync(new URL("../scripts/publish-data.sh", import.meta.url), "utf8");
const publishFile = readFileSync(new URL("../scripts/publish-data-file.sh", import.meta.url), "utf8");
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const runLine = (name: string) => {
  const runs = code(readFileSync(new URL(name, DIR), "utf8")).filter((l) => /^\s*- run: /.test(l));
  expect(runs, name).toHaveLength(1);
  return (runs[0] ?? "").replace(/^\s*- run: /, "").trimEnd();
};
const FUEL_RUN = 'scripts/publish-data-file.sh fuel/curitiba.json "ANP fuel prices for Curitiba" node scripts/fetch-fuel-prices.mjs';
const RECEITA_RUN = 'scripts/publish-data-file.sh --pass-gh-token receita/version.json "Receita calculator version" node scripts/check-receita-version.mjs';

/** `git` and `node` are stubs; `stub.git` runs on `checkout` (in the publish checkout), `stub.node` in the data folder. */
function runStubbed(line: string, stub: { git?: string; node?: string; branchExists?: boolean } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "curitibai-publish-test-"));
  try {
    const log = join(dir, "calls.log");
    const lsRemote = stub.branchExists ? 0 : 2;
    writeFileSync(join(dir, "git"), `#!/usr/bin/env bash\necho "git $*" >> "${log}"\n[[ " $* " == *" ls-remote "* ]] && exit ${lsRemote}\nif [[ " $* " == *" checkout "* ]]; then cd "$2" && { ${stub.git ?? ":"}; }; fi\nexit 0\n`);
    writeFileSync(join(dir, "node"), `#!/usr/bin/env bash\necho "node $* GH_TOKEN=\${GH_TOKEN-<unset>} DATA_DIR=\${CURITIBAI_DATA_DIR:+set}" >> "${log}"\ncd "$CURITIBAI_DATA_DIR" && { ${stub.node ?? ":"}; }\nexit 7\n`);
    chmodSync(join(dir, "git"), 0o755);
    chmodSync(join(dir, "node"), 0o755);
    writeFileSync(log, "");
    const r = spawnSync("bash", ["-c", line], {
      cwd: ROOT,
      encoding: "utf8",
      env: { PATH: `${dir}:${process.env.PATH}`, GITHUB_REPOSITORY: "owner/repo", GH_TOKEN: "fake-token", RUNNER_TEMP: dir },
    });
    return { status: r.status, stdout: r.stdout, stderr: r.stderr, calls: readFileSync(log, "utf8").trim().split("\n").filter(Boolean) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
/** Lines without their trailing comment. */
const code = (text: string) => text.split("\n").map((l) => l.replace(/\s#.*$/, ""));

describe("GitHub Actions workflows", () => {
  it("found the workflows", () => {
    expect(workflows.map((w) => w.name).sort()).toEqual(["collect.yml", "fuel-prices.yml", "publish.yml", "receita-version.yml", "source-watch.yml", "verify.yml"]);
  });

  it("use only the standard ubuntu-latest runner (free for public repositories), never a larger one", () => {
    for (const w of workflows) {
      const runsOn = code(w.text).filter((l) => /^\s*runs-on\s*:/.test(l));
      expect(runsOn.length, w.name).toBeGreaterThan(0);
      for (const l of runsOn) expect(l.trim(), w.name).toBe("runs-on: ubuntu-latest");
    }
  });

  it("pin every action by full commit SHA", () => {
    for (const w of workflows) {
      for (const l of code(w.text).filter((x) => /^\s*-?\s*uses\s*:/.test(x))) {
        expect(l.trim(), w.name).toMatch(/^-?\s*uses:\s*[\w.-]+\/[\w.\/-]+@[0-9a-f]{40}$/);
      }
    }
  });

  it("collect: nightly inside the robots Visit-time plus manual runs, 35 min (above the collector's 30-minute deadline), no overlap, write only on the job", () => {
    const lines = code(collect).map((l) => l.trimEnd());
    const crons = lines.filter((l) => /^\s*- cron:/.test(l));
    expect(crons).toEqual([
      '    - cron: "37 2 * * *"',
      '    - cron: "17 3 * * *"',
      '    - cron: "59 3 * * *"',
      '    - cron: "37 4 * * *"',
      '    - cron: "13 5 * * *"',
    ]);
    const starts = crons.map((l) => {
      const [mm, hh] = l.split('"')[1]!.split(" ").map(Number);
      return hh! * 60 + mm!;
    });
    for (const [i, t] of starts.entries()) {
      expect(t % 2, "odd minute").toBe(1);
      expect(t).toBeGreaterThanOrEqual(2 * 60); // robots Visit-time starts 02:00 UTC
      expect(t + 30).toBeLessThanOrEqual(5 * 60 + 50); // start plus the 30-minute deadline ends inside the collector's window
      if (i > 0) expect(t - starts[i - 1]!, "gap above the 35-minute job timeout").toBeGreaterThan(35);
    }
    // The tools' "scheduled around 02:37 UTC" and the docs come from the same constant: the first entry.
    const [hh, mm] = NIGHTLY_RUN_UTC.split(":").map(Number);
    expect(crons[0]).toBe(`    - cron: "${mm} ${hh} * * *"`);
    expect(readFileSync(new URL("../docs/local-data.md", import.meta.url), "utf8")).toContain(`at ${NIGHTLY_RUN_UTC} UTC`);
    expect(lines).toContain("  workflow_dispatch:");
    expect(collect).toMatch(/^permissions:\n {2}contents: read\n/m);
    expect(collect).toMatch(/^ {4}permissions:\n {6}contents: write\n/m);
    expect(lines.filter((l) => l.includes("contents: write"))).toHaveLength(1);
    expect(lines).toContain("    timeout-minutes: 35");
    expect(collect).toMatch(/^concurrency:\n {2}group: data-branch\n {2}cancel-in-progress: false\n/m);
    expect(collect).toContain("if: github.repository == 'Bossmann007/curitibai' && github.ref == 'refs/heads/main'");
    expect(collect).toContain("persist-credentials: false");
    expect(lines.join("\n")).not.toMatch(/npm (ci|install)/);
  });

  it("verify: the PR-size step runs only on pull_request, re-runs on body edits and gets the body from the environment", () => {
    const verify = readFileSync(new URL("verify.yml", DIR), "utf8");
    expect(verify).toContain("types: [opened, synchronize, reopened, edited]");
    expect(verify).toContain("fetch-depth: 2");
    expect(verify).toContain("if: github.event.action != 'edited' || github.event.pull_request.state == 'open'");
    expect(verify).toMatch(/- if: \$\{\{ !cancelled\(\) && steps\.checkout\.outcome == 'success' && github\.event_name == 'pull_request' && matrix\.node == 'nvmrc' \}\}\n {8}run: scripts\/pr-size\.mjs HEAD\^1 HEAD\n {8}env:\n {10}PR_BODY: \$\{\{ github\.event\.pull_request\.body \}\}\n/);
    expect(code(verify).filter((l) => l.includes("pull_request.body"))).toEqual(["          PR_BODY: ${{ github.event.pull_request.body }}"]);
  });

  it("verify: runs scripts/verify on Node 22.18.0 (the engines floor), 24 and .nvmrc, and a job named verify reports the required check", () => {
    const verify = readFileSync(new URL("verify.yml", DIR), "utf8");
    const engines = JSON.parse(readFileSync(new URL("../../package.json", DIR), "utf8")).engines.node as string;
    expect(verify).toContain('node: ["22.18.0", "24", "nvmrc"]');
    expect(engines).toBe(">=22.18.0");
    expect(verify).toContain("fail-fast: false");
    expect(verify).toMatch(/\n {2}verify:\n {4}needs: verify-node\n/);
    expect(verify).toContain('[ "$RESULT" = "success" ]');
  });

  it("publish: started by hand on main or a release tag, OIDC only in the job without npm ci, checks before the irreversible steps", () => {
    const wf = readFileSync(new URL("publish.yml", DIR), "utf8");
    const lines = code(wf).map((l) => l.trimEnd());
    const body = lines.join("\n");
    // Only workflow_dispatch: never on a tag, a push or a schedule (the owner pushes tags after merges).
    expect(body).toMatch(/^on:\n {2}workflow_dispatch:\n\n/m);
    expect(body).not.toMatch(/^\s*(push|pull_request|pull_request_target|schedule|tags|release|workflow_run):/m);
    expect(wf).toMatch(/^permissions: \{\}\n/m);
    expect(wf).toMatch(/^ {4}permissions:\n {6}contents: read\n {6}id-token: write/m);
    expect(lines.filter((l) => /: write$/.test(l))).toEqual(["      id-token: write"]);
    const gate = "    if: github.repository == 'Bossmann007/curitibai' && (github.ref == 'refs/heads/main' || startsWith(github.ref, 'refs/tags/v'))";
    expect(lines.filter((l) => l === gate)).toHaveLength(2); // both jobs
    expect(wf).toContain("[[ \"$tag_sha\" == \"$head_sha\" ]]");
    expect(wf.match(/persist-credentials: false/g)).toHaveLength(2);
    expect(body).not.toMatch(/secrets\.|NPM_TOKEN|NODE_AUTH_TOKEN|releases\/latest/);
    // The job with id-token runs no npm ci, install or tests: it gets dist/ from the verify job.
    const publishJob = body.slice(body.indexOf("\n  publish:\n"));
    const verifyJob = body.slice(0, body.indexOf("\n  publish:\n"));
    expect(verifyJob).not.toContain("id-token");
    expect(publishJob).toContain("needs: verify");
    // The owner approves each run in the GitHub environment "release" (main and v* only); npm's trusted publisher names it.
    expect(publishJob).toMatch(/^ {4}environment: release$/m);
    expect(publishJob).toContain("tag_sha\" == \"$(git rev-parse HEAD)\"");
    expect(publishJob).toContain('[[ "$sha" == "$APPROVED_SHA256" ]]');
    expect(publishJob).not.toMatch(/npm (ci|install|i|add|update|up|exec|x|test)\b|\bnpx\b|corepack|scripts\/verify|vitest/);
    expect(lines).toContain("      MCP_PUBLISHER_VERSION: v1.8.1");
    // Order: verify, validate and log in before npm publish; npm publish before the registry publish.
    const at = (re: RegExp) => lines.findIndex((l) => re.test(l));
    const order = [/^ {6}- run: scripts\/verify$/, /mcp-publisher validate server\.json$/, /mcp-publisher login github-oidc$/, /npm publish "\.\/\$TARBALL" --ignore-scripts 2>&1/, /mcp-publisher publish$/].map(at);
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(lines.filter((l) => /\bnpm publish\b/.test(l) && !/echo/.test(l))).toEqual(['          if ! npm publish "./$TARBALL" --ignore-scripts 2>&1 | tee npm-publish.log; then']);
    // npm publish uploads the tarball whose sha256 was checked (packed once, kept, hashed again just before), not a new
    // pack of the tree.
    expect(publishJob.match(/\bnpm pack\b/g)).toHaveLength(1);
    expect(publishJob).not.toContain('rm -f "$file"');
    expect(publishJob).toContain('echo "tarball=$file" >> "$GITHUB_OUTPUT"');
    expect(publishJob).toContain("TARBALL: ${{ steps.preflight.outputs.tarball }}");
    expect(publishJob.match(/\[\[ "\$sha" == "\$APPROVED_SHA256" \]\]/g)).toHaveLength(2);
    const publishStep = publishJob.slice(publishJob.indexOf("- name: Publish to npm"));
    const recheck = publishStep.indexOf('[[ "$sha" == "$APPROVED_SHA256" ]]');
    expect(recheck).toBeGreaterThan(0);
    expect(recheck).toBeLessThan(publishStep.indexOf("npm publish"));
  });

  it("release docs: the first release is 0.26.1, and its git tag/push commands name no other tag", () => {
    // Tag v0.26.0 is the commit before the 0.26.1 hardening; the first release must not be published from it. The first
    // release stays 0.26.1 while later versions are built (0.27.0 on): when it is done, update or drop this section and
    // this test together.
    const version = "0.26.1";
    const doc = readFileSync(new URL("../docs/development.md", import.meta.url), "utf8");
    const start = doc.indexOf("\nFirst release (");
    const end = doc.indexOf("\nEvery later release:", start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const section = doc.slice(start, end);
    expect(section).toContain(`First release (${version}), once.`);
    const commands = section.split("`").filter((piece, i) => i % 2 === 1 && /\bgit (tag|push)\b/.test(piece)).join("\n");
    const tags = commands.match(/\bv\d+\.\d+\.\d+\b/g) ?? [];
    expect(tags.length).toBeGreaterThan(0);
    expect(new Set(tags)).toEqual(new Set([`v${version}`]));
    expect(section).toContain(`on tag \`v${version}\``);
  });

  it("id-token only in the publish job of publish.yml, which runs in the release environment", () => {
    for (const w of workflows) {
      const text = code(w.text).join("\n");
      const count = (text.match(/^\s*id-token\s*:/gm) ?? []).length; // permission keys, not messages
      expect(count, w.name).toBe(w.name === "publish.yml" ? 1 : 0);
    }
    const jobs = code(readFileSync(new URL("publish.yml", DIR), "utf8")).join("\n").split(/\n(?= {2}[a-z_-]+:\n)/);
    const withToken = jobs.filter((j) => j.includes("id-token: write"));
    expect(withToken).toHaveLength(1);
    expect(withToken[0]).toMatch(/^ {2}publish:\n/);
    expect(withToken[0]).toMatch(/^ {4}environment: release$/m);
  });

  it("collect, receita-version and fuel-prices share one concurrency group (all three push to the data branch, docs/adr/0007)", () => {
    const group = (f: string) => /^concurrency:\n {2}group: (\S+)\n {2}cancel-in-progress: false\n/m.exec(readFileSync(new URL(f, DIR), "utf8"))?.[1];
    expect(group("collect.yml")).toBe("data-branch");
    expect(group("receita-version.yml")).toBe("data-branch");
    expect(group("fuel-prices.yml")).toBe("data-branch");
    // Every workflow that can push names the data branch group; no other workflow has contents: write.
    for (const w of workflows) {
      if (code(w.text).some((l) => /contents: write/.test(l))) expect(group(w.name), w.name).toBe("data-branch");
    }
  });

  it("fuel-prices: weekly (Saturday plus a Monday retry) and manual runs, away from the other writers, write only on the job, no npm install", () => {
    const wf = readFileSync(new URL("fuel-prices.yml", DIR), "utf8");
    const lines = code(wf).map((l) => l.trimEnd());
    expect(lines.filter((l) => /^\s*- cron:/.test(l))).toEqual(['    - cron: "41 11 * * 6"', '    - cron: "41 11 * * 1"']);
    // The tool's NOT_PUBLISHED message names the first entry.
    expect(FUEL_RUN_UTC).toBe("Saturday 11:41");
    expect(lines).toContain("  workflow_dispatch:");
    expect(wf).toMatch(/^permissions:\n {2}contents: read\n/m);
    expect(wf).toMatch(/^ {4}permissions:\n {6}contents: write\n/m);
    expect(lines.filter((l) => /: write$/.test(l))).toEqual(["      contents: write"]);
    expect(lines).toContain("    timeout-minutes: 10");
    expect(wf).toMatch(/^concurrency:\n {2}group: data-branch\n {2}cancel-in-progress: false\n/m);
    expect(wf).toContain("if: github.repository == 'Bossmann007/curitibai' && github.ref == 'refs/heads/main'");
    expect(wf).toContain("persist-credentials: false");
    expect(lines.join("\n")).not.toMatch(/npm (ci|install)/);
    expect(runLine("fuel-prices.yml")).toBe(FUEL_RUN);
  });

  it("publish-data-file.sh: pushes only the one allowed file to the data branch, never main, never forced; CMD runs once, as given", () => {
    const body = code(publishFile).filter((l) => !/^\s*#/.test(l));
    expect(publishFile).toContain("BRANCH=data");
    expect(body).toContain("  receita/version.json | fuel/curitiba.json) ;;");
    expect(body.filter((l) => /\bpubgit push\b/.test(l))).toEqual(['  if pubgit push -q origin "HEAD:refs/heads/$BRANCH"; then']);
    expect(body.join("\n")).not.toMatch(/--force|\+HEAD|refs\/heads\/main|add -A|add \.|events\/|phones\/|\beval\b|bash -c|set -x|export /);
    expect(body.filter((l) => /git -C "\$pub" add /.test(l))).toEqual(['    git -C "$pub" add -- "$FILE"']);
    expect(body.filter((l) => l.includes('"$@"') && !/pubgit\(\)/.test(l))).toEqual(['"${cmd_env[@]}" CURITIBAI_DATA_DIR="$data" "$@" || code=$?']);
    expect(body.filter((l) => /for attempt in 1 2/.test(l))).toHaveLength(1);
  });

  it("publish-data-file.sh: the fuel collector runs without GH_TOKEN, the Receita checker with it; CMD's exit code is the script's", () => {
    const fuel = runStubbed(runLine("fuel-prices.yml"));
    expect(fuel.calls.filter((c) => c.startsWith("node "))).toEqual(["node scripts/fetch-fuel-prices.mjs GH_TOKEN=<unset> DATA_DIR=set"]);
    expect(fuel.stdout).toContain("publish-data-file: nothing changed; no commit");
    expect(fuel.status).toBe(7);
    const receita = runStubbed(runLine("receita-version.yml"));
    expect(receita.calls.filter((c) => c.startsWith("node "))).toEqual(["node scripts/check-receita-version.mjs GH_TOKEN=fake-token DATA_DIR=set"]);
    expect(receita.status).toBe(7);
  });

  it("publish-data-file.sh: CMD never sees GH_TOKEN unless --pass-gh-token comes first; only the Receita workflow passes it", () => {
    const args = 'fuel/curitiba.json "x" node scripts/fetch-fuel-prices.mjs';
    const node = (r: ReturnType<typeof runStubbed>) => r.calls.filter((c) => c.startsWith("node "));
    expect(node(runStubbed(`scripts/publish-data-file.sh ${args}`))).toEqual(["node scripts/fetch-fuel-prices.mjs GH_TOKEN=<unset> DATA_DIR=set"]);
    expect(node(runStubbed(`scripts/publish-data-file.sh --pass-gh-token ${args}`))).toEqual([
      "node scripts/fetch-fuel-prices.mjs GH_TOKEN=fake-token DATA_DIR=set",
    ]);
    expect(workflows.filter((w) => w.text.includes("--pass-gh-token")).map((w) => w.name)).toEqual(["receita-version.yml"]);
  });

  describe("symlinks between the publish checkout and the data folder are refused (exit 1, nothing pushed)", () => {
    const FILE_RUN = 'scripts/publish-data-file.sh fuel/curitiba.json "x" node scripts/fetch-fuel-prices.mjs';
    const DATA_RUN = "scripts/publish-data.sh";
    const outside = () => {
      const d = mkdtempSync(join(tmpdir(), "curitibai-outside-"));
      return { target: join(d, "target.json"), done: () => rmSync(d, { recursive: true, force: true }) };
    };
    const publishes = (c: string) => / add -- | commit | push /.test(c);
    const refused = (r: ReturnType<typeof runStubbed>, nodeRan: boolean) => {
      expect(r.status).toBe(1);
      expect(r.stderr).toMatch(/refusing symlink/);
      expect(r.calls.some((c) => c.startsWith("node "))).toBe(nodeRan);
      expect(r.calls.filter(publishes)).toEqual([]);
    };

    for (const [run, file] of [[FILE_RUN, "fuel/curitiba.json"], [DATA_RUN, "events/events.json"]] as const) {
      const dirName = file.split("/")[0];
      it(`${run.split(" ")[0]}: a regular file still publishes (control)`, () => {
        const r = runStubbed(run, { node: `mkdir -p ${dirName} && echo '{}' > ${file}` });
        expect(r.status).toBe(7);
        expect(r.calls.filter(publishes)).toEqual([expect.stringContaining(` add -- `)]);
      });
      it(`${run.split(" ")[0]}: a symlink in the data branch checkout, before CMD runs`, () => {
        const o = outside();
        writeFileSync(o.target, "secret");
        try {
          refused(runStubbed(run, { branchExists: true, git: `mkdir -p ${dirName} && ln -s "${o.target}" ${file}` }), false);
        } finally {
          o.done();
        }
      });
      it(`${run.split(" ")[0]}: a dangling symlink in the checkout is not written through after CMD`, () => {
        const o = outside();
        try {
          refused(runStubbed(run, { branchExists: true, git: `mkdir -p ${dirName} && ln -s "${o.target}" ${file}`, node: `mkdir -p ${dirName} && echo '{}' > ${file}` }), false);
          expect(existsSync(o.target)).toBe(false);
        } finally {
          o.done();
        }
      });
      it(`${run.split(" ")[0]}: CMD leaves a symlinked file in the data folder`, () => {
        const o = outside();
        writeFileSync(o.target, "secret");
        try {
          refused(runStubbed(run, { node: `mkdir -p ${dirName} && ln -s "${o.target}" ${file}` }), true);
        } finally {
          o.done();
        }
      });
      it(`${run.split(" ")[0]}: CMD replaces the data folder itself with a symlink`, () => {
        const o = outside();
        const root = o.target.replace(/\/target\.json$/, "");
        try {
          refused(runStubbed(run, { node: `mkdir -p "${root}/${dirName}" && echo secret > "${root}/${file}" && cd .. && rm -rf data-dir && ln -s "${root}" data-dir` }), true);
        } finally {
          o.done();
        }
      });
      it(`${run.split(" ")[0]}: CMD leaves a symlinked folder in the data folder`, () => {
        const o = outside();
        writeFileSync(o.target.replace(/target\.json$/, file.split("/")[1]!), "secret");
        try {
          refused(runStubbed(run, { node: `ln -s "${o.target.replace(/\/target\.json$/, "")}" ${dirName}` }), true);
        } finally {
          o.done();
        }
      });
    }
  });

  it("publish-data-file.sh: refuses any other file, or fewer than three arguments, before any git command", () => {
    for (const line of [
      'scripts/publish-data-file.sh events/events.json "x" node scripts/check-receita-version.mjs',
      'scripts/publish-data-file.sh ../fuel/curitiba.json "x" node scripts/check-receita-version.mjs',
      'scripts/publish-data-file.sh fuel/curitiba.json "x"',
      'scripts/publish-data-file.sh --pass-gh-token fuel/curitiba.json "x"',
      'scripts/publish-data-file.sh --other fuel/curitiba.json "x" node scripts/fetch-fuel-prices.mjs',
    ]) {
      const r = runStubbed(line);
      expect(r.status, line).toBe(2);
      expect(r.calls, line).toEqual([]);
    }
  });

  it("publish-data.sh: pushes only the four public files to the data branch, never main, never forced", () => {
    expect(publish).toContain("BRANCH=data");
    expect(publish).toContain("FILES=(events/events.json events/status.json phones/phones.json phones/status.json)");
    expect(publish).toContain('push -q origin "HEAD:refs/heads/$BRANCH"');
    const pushes = code(publish).filter((l) => /\bpubgit push\b/.test(l) && !/^\s*#/.test(l));
    expect(pushes).toEqual(['  if pubgit push -q origin "HEAD:refs/heads/$BRANCH"; then']);
    expect(publish).not.toMatch(/--force|\+HEAD|refs\/heads\/main|add -A|add \./);
    expect(publish).toContain("env -u GH_TOKEN CURITIBAI_DATA_DIR=");
    // Later schedule entries skip once today's collection succeeded.
    expect(code(publish).filter((l) => l.includes("CURITIBAI_COLLECT_ONCE_A_DAY=1 node scripts/fetch-events.mjs"))).toHaveLength(1);
  });

  it("receita-version: monthly plus manual runs, short timeout, write permissions on the job only, no npm install", () => {
    const wf = readFileSync(new URL("receita-version.yml", DIR), "utf8");
    const lines = code(wf).map((l) => l.trimEnd());
    expect(lines.filter((l) => /^\s*- cron:/.test(l))).toEqual(['    - cron: "23 9 1 * *"', '    - cron: "23 9 2 * *"']);
    expect(lines).toContain("  workflow_dispatch:");
    expect(wf).toMatch(/^permissions:\n {2}contents: read\n/m);
    expect(wf).toMatch(/^ {4}permissions:\n {6}contents: write\n {6}issues: write\n/m);
    expect(lines.filter((l) => /: write$/.test(l))).toHaveLength(2);
    expect(lines).toContain("    timeout-minutes: 5");
    expect(wf).toMatch(/^concurrency:\n {2}group: data-branch\n {2}cancel-in-progress: false\n/m);
    expect(wf).toContain("if: github.repository == 'Bossmann007/curitibai' && github.ref == 'refs/heads/main'");
    expect(wf).toContain("persist-credentials: false");
    expect(lines.join("\n")).not.toMatch(/npm (ci|install)/);
    expect(runLine("receita-version.yml")).toBe(RECEITA_RUN);
  });
});
