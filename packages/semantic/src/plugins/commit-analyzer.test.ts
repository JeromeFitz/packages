import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

import { describe, expect, it } from "vitest";

import { commitAnalyzer } from "./commit-analyzer";

const require = createRequire(import.meta.url);
const requireFromSemanticRelease = createRequire(require.resolve("semantic-release"));
const analyzerPath = requireFromSemanticRelease.resolve("@semantic-release/commit-analyzer");

const analyze = async (message: string): Promise<null | string> => {
  const { analyzeCommits } = await import(pathToFileURL(analyzerPath).href);
  const [, pluginConfig] = commitAnalyzer() as [string, Record<string, unknown>];

  return analyzeCommits(pluginConfig, {
    commits: [{ hash: "0000000", message, subject: message.split("\n")[0] }],
    cwd: process.cwd(),
    logger: { log: () => undefined },
  });
};

describe("commit-analyzer bundled with semantic-release", () => {
  it.each([
    ["⬆️ (deps) fake-package@1.2.3 (#1)", "patch"],
    ["🐛 (fake-scope) fake thing", "patch"],
    ["✨ fake thing", "minor"],
    ["💥 fake thing", "major"],
    ["⬆️ (deps) fake-package@2 💥 (#1)", "major"],
    ["fake thing", null],
  ])("%s releases %s", async (message, release) => {
    expect(await analyze(message)).toBe(release);
  });
});
