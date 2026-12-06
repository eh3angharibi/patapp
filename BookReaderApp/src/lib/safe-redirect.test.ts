import { describe, expect, it } from "vitest";
import { safeNextPath } from "./safe-redirect";

describe("safeNextPath", () => {
  it.each([
    ["/books/1?x=2", "/books/1?x=2"],
    ["/admin", "/admin"],
  ])("keeps %s", (input, expected) => expect(safeNextPath(input)).toBe(expected));

  it.each([
    null,
    "",
    "https://evil.example",
    "//evil.example",
    String.raw`/\evil.example`,
    "javascript:alert(1)",
  ])("rejects %s", (input) => expect(safeNextPath(input)).toBe("/"));
});
