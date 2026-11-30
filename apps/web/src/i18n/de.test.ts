import {
  BELTS,
  CATEGORY_KINDS,
  ERROR_CODES,
  GI_MODES,
  GOALS,
  SKILL_LEVELS,
  TECHNIQUE_PERSPECTIVES,
  TRAINING_YEARS,
} from "@matiq/contracts";
import { describe, expect, it } from "vitest";
import { de } from "./de";

/** Collects every string leaf so empty copy is caught. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

describe("de.ts", () => {
  it("has a German label for every category kind", () => {
    for (const kind of CATEGORY_KINDS) expect(de.categories.kinds[kind]).toBeTruthy();
  });

  it("has a German message for every API error code", () => {
    for (const code of ERROR_CODES) expect(de.errors.codes[code]).toBeTruthy();
  });

  it("contains no empty strings", () => {
    for (const text of strings(de)) expect(text.trim()).not.toBe("");
  });

  it("has German labels for every assessment answer option", () => {
    const a = de.assessment;
    for (const v of BELTS) expect(a.belts[v]).toBeTruthy();
    for (const v of TRAINING_YEARS) expect(a.trainingYears[v]).toBeTruthy();
    for (const v of GI_MODES) expect(a.giPreferences[v]).toBeTruthy();
    for (const v of GOALS) expect(a.goals[v]).toBeTruthy();
    for (const v of TECHNIQUE_PERSPECTIVES) expect(a.perspectives[v]).toBeTruthy();
    for (const v of SKILL_LEVELS) expect(a.levels[v]).toBeTruthy();
  });

  it("formats assessment counters in German", () => {
    expect(de.assessment.progress(3, 7)).toBe("Schritt 3 von 7");
    expect(de.assessment.sessions(6)).toBe("6+");
    expect(de.assessment.stripes(1)).toBe("1 Streifen");
    expect(de.assessment.steps[6].counter(1)).toBe("1 Technik ausgewählt");
  });

  it("pluralises the category count", () => {
    expect(de.categories.count(1)).toBe("1 Kategorie");
    expect(de.categories.count(12)).toBe("12 Kategorien");
  });
});
