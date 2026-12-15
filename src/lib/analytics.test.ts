import { describe, expect, it } from "vitest";
import { visitSource } from "./analytics";

describe("visitSource", () => {
  it("keeps ?ref, falls back to utm_source, ignores other params", () => {
    expect(visitSource("?ref=li-post-12")).toEqual({ ref: "li-post-12" });
    expect(visitSource("?utm_source=substack&x=1")).toEqual({ ref: "substack" });
    expect(visitSource("?mode=supplier")).toBeUndefined();
    expect(visitSource("")).toBeUndefined();
  });
  it("drops anything that is not a short slug", () => {
    expect(visitSource("?ref=" + "a".repeat(200))).toBeUndefined();
    expect(visitSource("?ref=jane.doe%40acme.com")).toBeUndefined();
    expect(visitSource("?ref=a@b.com")).toBeUndefined();
    expect(visitSource("?ref=1234567890")).toBeUndefined();
    expect(visitSource("?ref=Jane%20Doe")).toBeUndefined();
    expect(visitSource("?ref=LI-Post-12")).toEqual({ ref: "li-post-12" });
  });
});
