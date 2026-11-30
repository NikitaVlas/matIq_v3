import type { AssessmentTechniqueOption } from "@matiq/contracts";
import { describe, expect, it } from "vitest";
import {
  firstIncompleteStep,
  fitsGiPreference,
  knownTechniqueGroups,
  newDraft,
  submissionOptions,
  toggle,
  withStepAnswers,
} from "./assessment";

const now = new Date("2026-11-30T10:00:00.000Z");
const later = new Date("2026-11-30T10:05:00.000Z");

const t = (
  slug: string,
  extra: Partial<AssessmentTechniqueOption> = {},
): AssessmentTechniqueOption => ({
  slug,
  nameDe: slug,
  position: "closed-guard",
  positionNameDe: "Closed Guard",
  level: "beginner",
  giMode: "both",
  isSubmission: false,
  ...extra,
});

describe("draft steps", () => {
  it("starts at step 1 and moves on after each answered step", () => {
    const step1 = withStepAnswers(
      null,
      1,
      { belt: "blue", stripes: 1, trainingYears: "1to2" },
      now,
    );
    expect(step1.currentStep).toBe(2);
    expect(step1.steps[1]?.belt).toBe("blue");
    expect(firstIncompleteStep(step1)).toBe(2);
  });

  it("keeps the furthest step when an earlier answer is changed", () => {
    let draft = newDraft(now);
    draft = withStepAnswers(draft, 1, { belt: "white", stripes: 0, trainingYears: "lt1" }, now);
    draft = withStepAnswers(draft, 2, { sessionsPerWeek: 3, giPreference: "gi" }, now);
    draft = withStepAnswers(draft, 1, { belt: "blue", stripes: 0, trainingYears: "lt1" }, later);
    expect(draft.currentStep).toBe(3);
    expect(draft.steps[1]?.belt).toBe("blue");
    expect(draft.updatedAt).toBe(later.toISOString());
  });

  it("never goes past the summary step", () => {
    const draft = withStepAnswers(
      { ...newDraft(now), currentStep: 7 },
      6,
      { knownTechniques: [] },
      now,
    );
    expect(draft.currentStep).toBe(7);
  });

  it("finds the first unanswered step, or 7 when all are answered", () => {
    expect(firstIncompleteStep(null)).toBe(1);
    const gap = {
      ...newDraft(now),
      steps: { 1: { belt: "blue" as const, stripes: 0, trainingYears: "lt1" as const } },
    };
    expect(firstIncompleteStep(gap)).toBe(2);
  });
});

describe("gi filter", () => {
  it("hides no-gi-only techniques for gi users and the other way round", () => {
    expect(fitsGiPreference({ giMode: "nogi" }, "gi")).toBe(false);
    expect(fitsGiPreference({ giMode: "gi" }, "nogi")).toBe(false);
    expect(fitsGiPreference({ giMode: "both" }, "gi")).toBe(true);
    expect(fitsGiPreference({ giMode: "nogi" }, "both")).toBe(true);
  });

  it("offers only submissions that fit the preference", () => {
    const options = [
      t("armbar", { isSubmission: true }),
      t("heel-hook", { isSubmission: true, giMode: "nogi" }),
      t("sweep"),
    ];
    expect(submissionOptions(options, "gi").map((o) => o.slug)).toEqual(["armbar"]);
    expect(submissionOptions(options, "both").map((o) => o.slug)).toEqual(["armbar", "heel-hook"]);
  });
});

describe("knownTechniqueGroups", () => {
  const options = [
    t("shrimp", { position: "side-control", positionNameDe: "Side Control" }),
    t("armbar"),
    t("omoplata", { level: "intermediate" }),
    t("berimbolo", { level: "advanced", position: "open-guard", positionNameDe: "Open Guard" }),
  ];
  const base = { giPreference: "both" as const, showAll: false, selected: new Set<string>() };

  it("groups by position in API order and filters levels by belt", () => {
    const groups = knownTechniqueGroups(options, { ...base, belt: "white" });
    expect(groups.map((g) => g.position)).toEqual(["side-control", "closed-guard"]);
    expect(groups[1]?.techniques.map((x) => x.slug)).toEqual(["armbar"]);
  });

  it("shows all levels on request", () => {
    const groups = knownTechniqueGroups(options, { ...base, belt: "white", showAll: true });
    expect(groups.flatMap((g) => g.techniques).length).toBe(4);
  });

  it("keeps selected techniques visible even when filtered out", () => {
    const groups = knownTechniqueGroups(options, {
      ...base,
      belt: "white",
      selected: new Set(["berimbolo"]),
    });
    expect(groups.flatMap((g) => g.techniques).map((x) => x.slug)).toContain("berimbolo");
  });
});

describe("toggle", () => {
  it("adds, removes and respects the maximum", () => {
    expect(toggle(["a"], "b")).toEqual(["a", "b"]);
    expect(toggle(["a", "b"], "a")).toEqual(["b"]);
    expect(toggle(["a", "b"], "c", 2)).toEqual(["a", "b"]);
  });
});
