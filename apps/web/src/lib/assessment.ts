// Pure assessment helpers (no React, no storage) – unit tested.
import {
  ASSESSMENT_STEP_COUNT,
  type AssessmentAnswerStep,
  type AssessmentDraft,
  type AssessmentTechniqueOption,
  type Belt,
  type GiMode,
  levelsForBelt,
} from "@matiq/contracts";

export type StepAnswers<S extends AssessmentAnswerStep> = NonNullable<AssessmentDraft["steps"][S]>;

export function newDraft(now: Date): AssessmentDraft {
  return { version: 1, currentStep: 1, steps: {}, updatedAt: now.toISOString() };
}

/**
 * Stores one step's answers. `currentStep` remembers the furthest step reached, so going back
 * to fix an earlier answer does not lose the user's place.
 */
export function withStepAnswers<S extends AssessmentAnswerStep>(
  draft: AssessmentDraft | null,
  step: S,
  answers: StepAnswers<S>,
  now: Date,
): AssessmentDraft {
  const base = draft ?? newDraft(now);
  return {
    ...base,
    steps: { ...base.steps, [step]: answers },
    currentStep: Math.min(ASSESSMENT_STEP_COUNT, Math.max(base.currentStep, step + 1)),
    updatedAt: now.toISOString(),
  };
}

/** First step without answers (1–6), or 7 (summary) when everything is answered. */
export function firstIncompleteStep(draft: AssessmentDraft | null): number {
  for (let step = 1; step < ASSESSMENT_STEP_COUNT; step++) {
    if (!draft?.steps[step as AssessmentAnswerStep]) return step;
  }
  return ASSESSMENT_STEP_COUNT;
}

/** Gi users don't see No-Gi-only techniques and vice versa; "both" sees everything. */
export function fitsGiPreference(technique: { giMode: GiMode }, preference: GiMode): boolean {
  if (preference === "both" || technique.giMode === "both") return true;
  return technique.giMode === preference;
}

export function submissionOptions(
  techniques: readonly AssessmentTechniqueOption[],
  preference: GiMode,
): AssessmentTechniqueOption[] {
  return techniques.filter((t) => t.isSubmission && fitsGiPreference(t, preference));
}

export interface TechniqueGroup {
  position: string;
  positionNameDe: string;
  techniques: AssessmentTechniqueOption[];
}

/**
 * Techniques for the "already known" step, grouped by position in API order.
 * Only levels that fit the belt unless `showAll`; already selected techniques always stay
 * visible so a selection never disappears when the filter changes.
 */
export function knownTechniqueGroups(
  techniques: readonly AssessmentTechniqueOption[],
  options: { belt: Belt; giPreference: GiMode; showAll: boolean; selected: ReadonlySet<string> },
): TechniqueGroup[] {
  const levels = new Set(levelsForBelt(options.belt));
  const groups = new Map<string, TechniqueGroup>();

  for (const technique of techniques) {
    const visible =
      options.selected.has(technique.slug) ||
      (fitsGiPreference(technique, options.giPreference) &&
        (options.showAll || levels.has(technique.level)));
    if (!visible) continue;

    let group = groups.get(technique.position);
    if (!group) {
      group = {
        position: technique.position,
        positionNameDe: technique.positionNameDe,
        techniques: [],
      };
      groups.set(technique.position, group);
    }
    group.techniques.push(technique);
  }
  return [...groups.values()];
}

/** Adds or removes an item, respecting an optional maximum (returns the same list if full). */
export function toggle<T>(items: readonly T[], item: T, max = Infinity): T[] {
  if (items.includes(item)) return items.filter((i) => i !== item);
  if (items.length >= max) return [...items];
  return [...items, item];
}
