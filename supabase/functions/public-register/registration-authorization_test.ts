import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { ownsParentAccount } from "../_shared/registration-authorization.ts";

Deno.test("parent registration can target only an owned family record", () => {
  const familyParentIds = new Set(["parent-a", "parent-b"]);
  assertEquals(ownsParentAccount("parent-a", familyParentIds), true);
  assertEquals(ownsParentAccount("another-family", familyParentIds), false);
  assertEquals(ownsParentAccount("existing-parent", new Set()), false);
});