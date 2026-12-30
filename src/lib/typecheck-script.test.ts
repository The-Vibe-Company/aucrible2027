import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("typecheck generates Next.js route types before running TypeScript", () => {
  const packageJson = JSON.parse(
    readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
  );

  assert.equal(packageJson.scripts.typecheck, "next typegen && tsc --noEmit");
});
