import { describe, expect, test } from "vitest";
import { resolveAuthJourney, TENANTED_NEXT } from "./src/lib/site-info";

describe("tenanted sign-in journey", () => {
  test("explicit intent restores the private-home destination", () => {
    expect(resolveAuthJourney("/add-home?tenanted=1", "tenanted"))
      .toEqual({ tenanted: true, next: TENANTED_NEXT });
  });
  test("intent without next still opens the tenanted form", () => {
    expect(resolveAuthJourney(undefined, "tenanted").next).toBe(TENANTED_NEXT);
  });
  test("old links work without intent", () => {
    expect(resolveAuthJourney("/add-home?tenanted=1", undefined).next).toBe(TENANTED_NEXT);
  });
  test("existing tenanted links keep context", () => {
    expect(resolveAuthJourney(TENANTED_NEXT, undefined).tenanted).toBe(true);
  });
  test("unrelated return paths are preserved", () => {
    expect(resolveAuthJourney("/dashboard/passport", undefined))
      .toEqual({ tenanted: false, next: "/dashboard/passport" });
  });
  test("unsafe return paths are rejected", () => {
    for (const path of ["https://example.com", "//example.com", "/\\example.com"]) {
      expect(resolveAuthJourney(path, undefined).next).toBeUndefined();
    }
  });
  test("vacant add-home is not misidentified as tenanted", () => {
    expect(resolveAuthJourney("/add-home?tenanted=0", undefined).tenanted).toBe(false);
  });
});