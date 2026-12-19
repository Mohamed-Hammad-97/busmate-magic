// @ts-ignore bun test runner types
import { describe, expect, it } from "bun:test";
import { safeInternalRedirect } from "./safeInternalRedirect";

describe("safe internal redirect", () => {
  const origin = "https://seater.org";

  it("keeps valid same-site paths, queries, and hashes", () => {
    expect(safeInternalRedirect("/.lovable/oauth/consent?state=abc#return", origin))
      .toBe("/.lovable/oauth/consent?state=abc#return");
  });

  it("rejects external, protocol-relative, and backslash destinations", () => {
    expect(safeInternalRedirect("https://attacker.example", origin)).toBeNull();
    expect(safeInternalRedirect("//attacker.example", origin)).toBeNull();
    expect(safeInternalRedirect("/\\\\attacker.example", origin)).toBeNull();
  });

  it("rejects control characters and whitespace-prefixed paths", () => {
    expect(safeInternalRedirect("/\n/attacker", origin)).toBeNull();
    expect(safeInternalRedirect(" /dashboard", origin)).toBeNull();
  });
});