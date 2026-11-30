import { describe, expect, it } from "vitest";
import {
  ASSESSMENT_RATING_KEYS,
  type AssessmentDraft,
  AssessmentDraftSchema,
  AssessmentStep1Schema,
  AssessmentStep3Schema,
  AssessmentStep4Schema,
  AssessmentStep5Schema,
  draftToAnswers,
  levelsForBelt,
} from "./assessment.ts";

const allRatings = (rating: number | null = 3) =>
  ASSESSMENT_RATING_KEYS.map((key) => ({ ...key, rating }));

const completeDraft: AssessmentDraft = {
  version: 1,
  currentStep: 7,
  steps: {
    1: { belt: "blue", stripes: 2, trainingYears: "1to2" },
    2: { sessionsPerWeek: 3, giPreference: "both" },
    3: { goals: ["competition"], focusNote: "Half Guard unten" },
    4: { ratings: allRatings() },
    5: { favoriteSubmissions: ["triangle-from-guard", "rear-naked-choke"] },
    6: { knownTechniques: ["shrimp", "bridge"] },
  },
  updatedAt: "2026-11-30T10:00:00.000Z",
};

describe("rating keys", () => {
  it("asks Stand once and the other 7 positions top and bottom (15 ratings)", () => {
    expect(ASSESSMENT_RATING_KEYS).toHaveLength(15);
    expect(ASSESSMENT_RATING_KEYS.filter((k) => k.position === "standing")).toEqual([
      { position: "standing", perspective: "neutral" },
    ]);
  });
});

describe("step schemas", () => {
  it("step 1 rejects more than 4 stripes and unknown belts", () => {
    expect(
      AssessmentStep1Schema.safeParse({ belt: "blue", stripes: 5, trainingYears: "lt1" }).success,
    ).toBe(false);
    expect(
      AssessmentStep1Schema.safeParse({ belt: "green", stripes: 0, trainingYears: "lt1" }).success,
    ).toBe(false);
  });

  it("step 3 needs at least one goal and no duplicates", () => {
    expect(AssessmentStep3Schema.safeParse({ goals: [] }).success).toBe(false);
    expect(AssessmentStep3Schema.safeParse({ goals: ["fitness", "fitness"] }).success).toBe(false);
    expect(AssessmentStep3Schema.safeParse({ goals: ["fitness"] }).success).toBe(true);
  });

  it("step 3 trims the focus note and limits its length", () => {
    expect(
      AssessmentStep3Schema.parse({ goals: ["hobby"], focusNote: "  Guard  " }).focusNote,
    ).toBe("Guard");
    expect(
      AssessmentStep3Schema.safeParse({ goals: ["hobby"], focusNote: "x".repeat(501) }).success,
    ).toBe(false);
  });

  it("step 4 accepts 'Weiß nicht' (null) but needs every position/perspective exactly once", () => {
    expect(AssessmentStep4Schema.safeParse({ ratings: allRatings(null) }).success).toBe(true);
    expect(AssessmentStep4Schema.safeParse({ ratings: allRatings().slice(1) }).success).toBe(false);
    expect(
      AssessmentStep4Schema.safeParse({ ratings: [...allRatings(), allRatings()[0]] }).success,
    ).toBe(false);
    expect(
      AssessmentStep4Schema.safeParse({
        ratings: [...allRatings(), { position: "standing", perspective: "top", rating: 2 }],
      }).success,
    ).toBe(false);
  });

  it("step 4 rejects ratings outside 1–5", () => {
    expect(AssessmentStep4Schema.safeParse({ ratings: allRatings(6) }).success).toBe(false);
    expect(AssessmentStep4Schema.safeParse({ ratings: allRatings(0) }).success).toBe(false);
  });

  it("step 5 allows at most 5 unique submissions", () => {
    const six = ["a", "b", "c", "d", "e", "f"];
    expect(AssessmentStep5Schema.safeParse({ favoriteSubmissions: six }).success).toBe(false);
    expect(AssessmentStep5Schema.safeParse({ favoriteSubmissions: ["a", "a"] }).success).toBe(
      false,
    );
    expect(AssessmentStep5Schema.safeParse({ favoriteSubmissions: [] }).success).toBe(true);
  });
});

describe("draft", () => {
  it("round-trips a complete draft and merges it into answers", () => {
    const parsed = AssessmentDraftSchema.parse(JSON.parse(JSON.stringify(completeDraft)));
    const answers = draftToAnswers(parsed);
    expect(answers?.belt).toBe("blue");
    expect(answers?.ratings).toHaveLength(15);
    expect(answers?.knownTechniques).toEqual(["shrimp", "bridge"]);
  });

  it("returns null answers while a step is missing", () => {
    const { 6: _skipped, ...steps } = completeDraft.steps;
    expect(draftToAnswers({ ...completeDraft, steps })).toBeNull();
  });

  it("rejects drafts from an unknown version (old localStorage data)", () => {
    expect(AssessmentDraftSchema.safeParse({ ...completeDraft, version: 2 }).success).toBe(false);
  });
});

describe("levelsForBelt", () => {
  it("shows beginners only beginner techniques and grows with the belt", () => {
    expect(levelsForBelt("white")).toEqual(["beginner"]);
    expect(levelsForBelt("blue")).toEqual(["beginner", "intermediate"]);
    expect(levelsForBelt("purple")).toEqual(["beginner", "intermediate", "advanced"]);
    expect(levelsForBelt("black")).toEqual(["beginner", "intermediate", "advanced"]);
  });
});
