// Assessment ("Fragebogen"): answer options and per-step schemas.
// The same schemas validate the web form, the guest draft in localStorage and the API.
// Answers reference positions and techniques by slug, so a draft does not depend on DB ids.
import { z } from "zod";
import {
  GI_MODES,
  type SkillLevel,
  SKILL_LEVELS,
  TECHNIQUE_PERSPECTIVES,
  type TechniquePerspective,
} from "./enums.ts";

export const ASSESSMENT_STEP_COUNT = 7;

export const BELTS = ["white", "blue", "purple", "brown", "black"] as const;
export type Belt = (typeof BELTS)[number];

export const MAX_STRIPES = 4;

/** Time on the mats, as ranges (exact years are not needed and are easier to get wrong). */
export const TRAINING_YEARS = ["lt1", "1to2", "3to5", "gt5"] as const;
export type TrainingYears = (typeof TRAINING_YEARS)[number];

/** Sessions per week; 6 means "6 or more". */
export const MIN_SESSIONS_PER_WEEK = 1;
export const MAX_SESSIONS_PER_WEEK = 6;

export const GOALS = ["competition", "self_defense", "fitness", "hobby", "instructor"] as const;
export type Goal = (typeof GOALS)[number];

export const MAX_FOCUS_NOTE_LENGTH = 500;
export const MAX_FAVORITE_SUBMISSIONS = 5;
export const MAX_KNOWN_TECHNIQUES = 300;

/**
 * Positions rated in step 4, in display order, with the perspectives that get a rating.
 * Slugs must exist in the positions table (base seed checks this).
 */
export const ASSESSMENT_POSITIONS = [
  { slug: "standing", perspectives: ["neutral"] },
  { slug: "closed-guard", perspectives: ["top", "bottom"] },
  { slug: "open-guard", perspectives: ["top", "bottom"] },
  { slug: "half-guard", perspectives: ["top", "bottom"] },
  { slug: "side-control", perspectives: ["top", "bottom"] },
  { slug: "mount", perspectives: ["top", "bottom"] },
  { slug: "back-control", perspectives: ["top", "bottom"] },
  { slug: "turtle", perspectives: ["top", "bottom"] },
] as const satisfies readonly {
  slug: string;
  perspectives: readonly TechniquePerspective[];
}[];

/** Every (position, perspective) pair that step 4 asks for. */
export const ASSESSMENT_RATING_KEYS = ASSESSMENT_POSITIONS.flatMap((p) =>
  p.perspectives.map((perspective) => ({ position: p.slug, perspective })),
);

/**
 * Technique levels a belt usually knows; used to filter the "known techniques" step so a
 * white belt is not shown advanced leg locks. Higher levels stay reachable via "show all".
 */
export function levelsForBelt(belt: Belt): SkillLevel[] {
  switch (belt) {
    case "white":
      return ["beginner"];
    case "blue":
      return ["beginner", "intermediate"];
    default:
      return [...SKILL_LEVELS];
  }
}

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

const uniqueSlugs = (max: number) =>
  z
    .array(slug)
    .max(max)
    .refine((items) => new Set(items).size === items.length, "Duplicate entries");

// --- Steps ------------------------------------------------------------------

/** Step 1: belt, stripes, time on the mats. */
export const AssessmentStep1Schema = z.object({
  belt: z.enum(BELTS),
  stripes: z.number().int().min(0).max(MAX_STRIPES),
  trainingYears: z.enum(TRAINING_YEARS),
});

/** Step 2: training frequency and Gi / No-Gi preference. */
export const AssessmentStep2Schema = z.object({
  sessionsPerWeek: z.number().int().min(MIN_SESSIONS_PER_WEEK).max(MAX_SESSIONS_PER_WEEK),
  giPreference: z.enum(GI_MODES),
});

/** Step 3: goals (at least one) and an optional free-text focus. */
export const AssessmentStep3Schema = z.object({
  goals: z
    .array(z.enum(GOALS))
    .min(1)
    .refine((items) => new Set(items).size === items.length, "Duplicate entries"),
  focusNote: z.string().trim().max(MAX_FOCUS_NOTE_LENGTH).optional(),
});

export const PositionRatingSchema = z.object({
  position: slug,
  perspective: z.enum(TECHNIQUE_PERSPECTIVES),
  /** 1 = very weak … 5 = very strong; null = "Weiß nicht". */
  rating: z.number().int().min(1).max(5).nullable(),
});
export type PositionRating = z.infer<typeof PositionRatingSchema>;

/** Step 4: exactly one rating (or "Weiß nicht") for every position/perspective pair. */
export const AssessmentStep4Schema = z.object({
  ratings: z.array(PositionRatingSchema).superRefine((ratings, ctx) => {
    const key = (r: { position: string; perspective: string }) => `${r.position}:${r.perspective}`;
    const expected = new Set(ASSESSMENT_RATING_KEYS.map(key));
    const seen = new Set<string>();
    for (const rating of ratings) {
      const k = key(rating);
      if (!expected.has(k)) ctx.addIssue({ code: "custom", message: `Unexpected rating ${k}` });
      if (seen.has(k)) ctx.addIssue({ code: "custom", message: `Duplicate rating ${k}` });
      seen.add(k);
    }
    for (const k of expected) {
      if (!seen.has(k)) ctx.addIssue({ code: "custom", message: `Missing rating ${k}` });
    }
  }),
});

/** Step 5: up to 5 favourite submissions (technique slugs). */
export const AssessmentStep5Schema = z.object({
  favoriteSubmissions: uniqueSlugs(MAX_FAVORITE_SUBMISSIONS),
});

/** Step 6: techniques the user already knows (may be empty: the step is skippable). */
export const AssessmentStep6Schema = z.object({
  knownTechniques: uniqueSlugs(MAX_KNOWN_TECHNIQUES),
});

export const ASSESSMENT_STEP_SCHEMAS = {
  1: AssessmentStep1Schema,
  2: AssessmentStep2Schema,
  3: AssessmentStep3Schema,
  4: AssessmentStep4Schema,
  5: AssessmentStep5Schema,
  6: AssessmentStep6Schema,
} as const;
export type AssessmentAnswerStep = keyof typeof ASSESSMENT_STEP_SCHEMAS;

/** All answers of a completed assessment (step 7 is the summary, it has no own answers). */
export const AssessmentAnswersSchema = AssessmentStep1Schema.extend(AssessmentStep2Schema.shape)
  .extend(AssessmentStep3Schema.shape)
  .extend(AssessmentStep4Schema.shape)
  .extend(AssessmentStep5Schema.shape)
  .extend(AssessmentStep6Schema.shape);
export type AssessmentAnswers = z.infer<typeof AssessmentAnswersSchema>;

/**
 * Work in progress (guest draft in localStorage, later the DB draft). Each step's answers are
 * stored once that step was completed; `currentStep` is where the user continues.
 */
export const AssessmentDraftSchema = z.object({
  version: z.literal(1),
  currentStep: z.number().int().min(1).max(ASSESSMENT_STEP_COUNT),
  steps: z.object({
    1: AssessmentStep1Schema.optional(),
    2: AssessmentStep2Schema.optional(),
    3: AssessmentStep3Schema.optional(),
    4: AssessmentStep4Schema.optional(),
    5: AssessmentStep5Schema.optional(),
    6: AssessmentStep6Schema.optional(),
  }),
  updatedAt: z.iso.datetime(),
});
export type AssessmentDraft = z.infer<typeof AssessmentDraftSchema>;

/** Merges a complete draft into answers; returns null while any step is missing. */
export function draftToAnswers(draft: AssessmentDraft): AssessmentAnswers | null {
  const result = AssessmentAnswersSchema.safeParse({
    ...draft.steps[1],
    ...draft.steps[2],
    ...draft.steps[3],
    ...draft.steps[4],
    ...draft.steps[5],
    ...draft.steps[6],
  });
  return result.success ? result.data : null;
}

// --- Options (GET /assessment/options) --------------------------------------

export const AssessmentPositionOptionSchema = z.object({
  slug: z.string(),
  nameDe: z.string(),
  perspectives: z.array(z.enum(TECHNIQUE_PERSPECTIVES)),
});

export const AssessmentTechniqueOptionSchema = z.object({
  slug: z.string(),
  nameDe: z.string(),
  position: z.string(),
  /** For grouping in step 6, also for positions that are not rated in step 4. */
  positionNameDe: z.string(),
  level: z.enum(SKILL_LEVELS),
  giMode: z.enum(GI_MODES),
  isSubmission: z.boolean(),
});
export type AssessmentTechniqueOption = z.infer<typeof AssessmentTechniqueOptionSchema>;

/** Everything the assessment UI needs to render steps 4–6. */
export const AssessmentOptionsResponseSchema = z.object({
  positions: z.array(AssessmentPositionOptionSchema),
  techniques: z.array(AssessmentTechniqueOptionSchema),
});
export type AssessmentOptionsResponse = z.infer<typeof AssessmentOptionsResponseSchema>;
