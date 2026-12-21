import test from "node:test";
import assert from "node:assert/strict";

test("frontend API fallback is a usable local backend URL", () => {
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
  assert.equal(api, "http://localhost:8080");
});
