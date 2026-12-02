import { describe, expect, it } from "vitest";
import { firstLang, keptBirthday, keptLang } from "./kept";

describe("what the browser kept", () => {
  it("brings back a birthday only if it's still a birthday", () => {
    expect(keptBirthday("2000-03-10", "2026-12-02")).toBe("2000-03-10");
    expect(keptBirthday(null, "2026-12-02")).toBe("");
    expect(keptBirthday("", "2026-12-02")).toBe("");
    expect(keptBirthday("not a date", "2026-12-02")).toBe("");
    expect(keptBirthday("2030-01-01", "2026-12-02")).toBe(""); // a clock set wrong once
    expect(keptBirthday('{"birthday":"2000-03-10"}', "2026-12-02")).toBe("");
  });

  it("brings back a language it speaks, and nothing else", () => {
    expect(keptLang("ar")).toBe("ar");
    expect(keptLang("fr")).toBe("fr");
    expect(keptLang("de")).toBe(null);
    expect(keptLang(null)).toBe(null);
  });
});

describe("the first visit", () => {
  it("speaks the browser's language when it's one of the three", () => {
    expect(firstLang(["fr-FR", "en"])).toBe("fr");
    expect(firstLang(["ar-MA"])).toBe("ar");
    expect(firstLang(["de-DE", "ar"])).toBe("ar");
    expect(firstLang(["de-DE"])).toBe("en");
    expect(firstLang([])).toBe("en");
  });
});
