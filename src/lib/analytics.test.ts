import { describe, expect, it } from "vitest";
import { visitSource } from "./analytics";

describe("visitSource", () => {
  it("keeps ?ref, falls back to utm_source, ignores other params", () => {
    expect(visitSource("?ref=li-post-12")).toEqual({ ref: "li-post-12" });
    expect(visitSource("?utm_source=substack&x=1")).toEqual({ ref: "substack" });
    expect(visitSource("?mode=supplier")).toBeUndefined();
    expect(visitSource("")).toBeUndefined();
  });
  it("caps the length", () => {
    expect(visitSource("?ref=" + "a".repeat(200))!.ref).toHaveLength(64);
  });
});
