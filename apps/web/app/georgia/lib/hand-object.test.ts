import { test } from "node:test";
import assert from "node:assert/strict";
import {
  canRoleHandObjects,
  inferHandedFromRequest,
  sanitizeHandedObjectId,
  sanitizeHandedObjectIds,
} from "./hand-object";

test("sanitizeHandedObjectId accepts GEORGIA_OBJECTS ids only", () => {
  assert.equal(sanitizeHandedObjectId("tsqali"), "tsqali");
  assert.equal(sanitizeHandedObjectId("water"), undefined);
  assert.equal(sanitizeHandedObjectId("tsqali", ["sashmeli"]), undefined);
  assert.equal(sanitizeHandedObjectId("tsqali", ["tsqali", "sashmeli"]), "tsqali");
});

test("sanitizeHandedObjectIds dedupes", () => {
  assert.deepEqual(sanitizeHandedObjectIds(["tsqali", "tsqali", "nope", "qava"]), [
    "tsqali",
    "qava",
  ]);
});

test("cabin_crew can hand; lift_attendant cannot", () => {
  assert.equal(canRoleHandObjects("cabin_crew"), true);
  assert.equal(canRoleHandObjects("lift_attendant"), false);
});

test("inferHandedFromRequest credits pointed / said tsqali for cabin", () => {
  assert.deepEqual(
    inferHandedFromRequest({
      role: "cabin_crew",
      pointedId: "tsqali",
      sceneObjectIds: ["tsqali", "sashmeli"],
    }),
    ["tsqali"],
  );
  assert.deepEqual(
    inferHandedFromRequest({
      role: "cabin_crew",
      said: "tsqali tu sheidzleba",
      sceneObjectIds: ["tsqali", "sashmeli"],
    }),
    ["tsqali"],
  );
  assert.deepEqual(
    inferHandedFromRequest({
      role: "cabin_crew",
      said: "tsqali",
      sceneObjectIds: ["tsqali"],
      alreadyHanded: ["tsqali"],
    }),
    [],
  );
});
