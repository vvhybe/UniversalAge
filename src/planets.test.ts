import { describe, expect, it } from "vitest";
import { facts, planets } from "./planets";

const figures = (lang: "en" | "fr" | "ar") =>
  planets.flatMap((p) => facts.map((f) => ({ where: `${p.id} ${f}`, text: p.text[lang][f] })));

describe("the planets' figures", () => {
  it("are written in French in French: milliards, millions de, a decimal comma, spaced thousands", () => {
    for (const { where, text } of figures("fr")) {
      expect(text, where).not.toMatch(/billion/);
      expect(text, where).not.toMatch(/millions? (km|kg)/); // "58 millions de km", never "58 million km"
      expect(text, where).not.toMatch(/\d\.\d/); // no decimal point
    }
    // the radii run to thousands: grouped with a narrow no-break space, never an English comma
    for (const p of planets) expect(p.text.fr.radius, p.id).toMatch(/^\d{1,3}(\u202f\d{3})*(,\d+)? km$/);
    const saturn = planets.find((p) => p.id === "saturn")!.text.fr;
    expect(saturn.distance).toBe("1,434 milliard de km");
    expect(saturn.surfaceArea).toBe("42,7 milliards de km²");
    expect(planets.find((p) => p.id === "mercury")!.text.fr.radius).toBe("2 439,7 km");
  });

  it("are written in Arabic with Arabic words and units, Western digits kept", () => {
    for (const { where, text } of figures("ar")) {
      expect(text, where).not.toMatch(/million|billion|km|kg|g\/cm/);
    }
    expect(planets.find((p) => p.id === "saturn")!.text.ar.distance).toBe("1.434 مليار كم");
    expect(planets.find((p) => p.id === "earth")!.text.ar.density).toBe("5.51 غ/سم³");
  });

  it("name the Earth right in Arabic", () => {
    expect(planets.find((p) => p.id === "earth")!.text.ar.name).toBe("الأرض");
  });
});
