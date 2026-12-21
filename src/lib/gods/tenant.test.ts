import assert from "node:assert/strict";
import test from "node:test";
import { assertOperatorId, visibleToOperator } from "./tenant.ts";

test("another operator cannot see these rows", () => {
  const rows = [
    { operatorId: "dev-user", id: "watch" },
    { operatorId: "user_b", id: "watch" },
  ];
  assert.deepEqual(
    visibleToOperator(rows, "user_b").map((row) => row.operatorId),
    ["user_b"],
  );
  assert.equal(visibleToOperator(rows, "dev-user").length, 1);
});

test("operator ids with spaces or key separators are refused", () => {
  assert.equal(assertOperatorId("dev-user"), "dev-user");
  assert.throws(() => assertOperatorId("dev user"), /unsafe|missing/);
  assert.throws(() => assertOperatorId("a:b"), /unsafe|missing/);
  assert.throws(() => assertOperatorId(""), /unsafe|missing/);
});
