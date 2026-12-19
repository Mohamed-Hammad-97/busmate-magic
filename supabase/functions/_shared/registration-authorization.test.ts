// @ts-ignore bun test runner types
import { describe, expect, it } from "bun:test";
import { ownsParentAccount } from "./registration-authorization";

describe("parent registration ownership", () => {
  it("allows only a target parent record in the signed-in family's IDs", () => {
    const ownedIds = new Set(["parent-a", "sibling-family-row"]);
    expect(ownsParentAccount("parent-a", ownedIds)).toBe(true);
    expect(ownsParentAccount("sibling-family-row", ownedIds)).toBe(true);
    expect(ownsParentAccount("another-family", ownedIds)).toBe(false);
  });

  it("does not allow an unauthenticated caller to attach a child", () => {
    expect(ownsParentAccount("existing-parent", new Set())).toBe(false);
  });
});