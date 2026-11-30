"use client";

import {
  ASSESSMENT_POSITIONS,
  ASSESSMENT_RATING_KEYS,
  AssessmentStep4Schema,
  AssessmentStep5Schema,
  AssessmentStep6Schema,
  MAX_FAVORITE_SUBMISSIONS,
} from "@matiq/contracts";
import { useState } from "react";
import { de } from "@/i18n/de";
import { knownTechniqueGroups, submissionOptions, toggle } from "@/lib/assessment";
import { useAssessment } from "./assessment-context";
import { ChoiceButton, StepFrame } from "./ui";
import { useGoToStep } from "./use-go-to-step";

const ratingKey = (position: string, perspective: string) => `${position}:${perspective}`;

/** undefined = not answered yet, null = "Weiß nicht", 1–5 = rating. */
type RatingState = Record<string, number | null | undefined>;

export function Step4() {
  const { draft, options, saveStep } = useAssessment();
  const goTo = useGoToStep();
  const [ratings, setRatings] = useState<RatingState>(() =>
    Object.fromEntries(
      (draft?.steps[4]?.ratings ?? []).map((r) => [ratingKey(r.position, r.perspective), r.rating]),
    ),
  );
  const [error, setError] = useState<string | null>(null);
  const t = de.assessment.steps[4];
  const nameOf = (slug: string) => options.positions.find((p) => p.slug === slug)?.nameDe ?? slug;

  const submit = () => {
    const unanswered = ASSESSMENT_RATING_KEYS.some(
      (k) => ratings[ratingKey(k.position, k.perspective)] === undefined,
    );
    const result = AssessmentStep4Schema.safeParse({
      ratings: ASSESSMENT_RATING_KEYS.map((k) => ({
        ...k,
        rating: ratings[ratingKey(k.position, k.perspective)] ?? null,
      })),
    });
    if (unanswered || !result.success) return setError(t.error);
    saveStep(4, result.data);
    goTo(5);
  };

  return (
    <StepFrame step={4} title={t.title} intro={t.intro} error={error} onSubmit={submit}>
      <p className="-mt-4 text-sm text-neutral-500">{t.scale}</p>
      {ASSESSMENT_POSITIONS.map((position) => (
        <section
          key={position.slug}
          className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <h2 className="font-semibold">{nameOf(position.slug)}</h2>
          {position.perspectives.map((perspective) => {
            const key = ratingKey(position.slug, perspective);
            const value = ratings[key];
            const set = (rating: number | null) => setRatings((r) => ({ ...r, [key]: rating }));
            const perspectiveLabel = de.assessment.perspectives[perspective];
            return (
              <div
                key={perspective}
                role="group"
                aria-label={`${nameOf(position.slug)} ${perspectiveLabel}`}
              >
                {position.perspectives.length > 1 && (
                  <p className="mb-1.5 text-sm text-neutral-600 dark:text-neutral-400">
                    {perspectiveLabel}
                  </p>
                )}
                {/* 1–5 share the width, "Weiß nicht" stays on the same line even at 320px. */}
                <div className="grid grid-cols-[repeat(5,minmax(0,1fr))_auto] gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <ChoiceButton
                      key={n}
                      selected={value === n}
                      onClick={() => set(n)}
                      label={t.ratingLabel(nameOf(position.slug), perspectiveLabel, n)}
                      className="px-0"
                    >
                      {n}
                    </ChoiceButton>
                  ))}
                  <ChoiceButton
                    selected={value === null}
                    onClick={() => set(null)}
                    className="px-2 text-xs"
                  >
                    {t.unknown}
                  </ChoiceButton>
                </div>
              </div>
            );
          })}
        </section>
      ))}
    </StepFrame>
  );
}

export function Step5() {
  const { draft, options, saveStep } = useAssessment();
  const goTo = useGoToStep();
  const [selected, setSelected] = useState<string[]>(draft?.steps[5]?.favoriteSubmissions ?? []);
  const [limitHit, setLimitHit] = useState(false);
  const t = de.assessment.steps[5];

  const giPreference = draft?.steps[2]?.giPreference ?? "both";
  const choices = submissionOptions(options.techniques, giPreference);
  // Keep earlier picks visible even if the Gi preference changed since.
  const hiddenPicks = options.techniques.filter(
    (o) => selected.includes(o.slug) && !choices.includes(o),
  );

  const pick = (slug: string) => {
    const full = !selected.includes(slug) && selected.length >= MAX_FAVORITE_SUBMISSIONS;
    setLimitHit(full);
    setSelected((current) => toggle(current, slug, MAX_FAVORITE_SUBMISSIONS));
  };

  const submit = () => {
    const result = AssessmentStep5Schema.safeParse({ favoriteSubmissions: selected });
    if (!result.success) return;
    saveStep(5, result.data);
    goTo(6);
  };

  return (
    <StepFrame
      step={5}
      title={t.title}
      intro={t.intro}
      error={limitHit ? t.limit : null}
      onSubmit={submit}
    >
      <p className="-mt-4 text-sm text-neutral-500" aria-live="polite">
        {t.counter(selected.length, MAX_FAVORITE_SUBMISSIONS)}
      </p>
      <div className="flex flex-wrap gap-2">
        {[...choices, ...hiddenPicks].map((option) => (
          <ChoiceButton
            key={option.slug}
            selected={selected.includes(option.slug)}
            onClick={() => pick(option.slug)}
            className="rounded-full"
          >
            {option.nameDe}
          </ChoiceButton>
        ))}
      </div>
    </StepFrame>
  );
}

export function Step6() {
  const { draft, options, saveStep } = useAssessment();
  const goTo = useGoToStep();
  const [selected, setSelected] = useState<string[]>(draft?.steps[6]?.knownTechniques ?? []);
  const [showAll, setShowAll] = useState(false);
  const t = de.assessment.steps[6];

  const groups = knownTechniqueGroups(options.techniques, {
    belt: draft?.steps[1]?.belt ?? "white",
    giPreference: draft?.steps[2]?.giPreference ?? "both",
    showAll,
    selected: new Set(selected),
  });

  const submit = () => {
    const result = AssessmentStep6Schema.safeParse({ knownTechniques: selected });
    if (!result.success) return;
    saveStep(6, result.data);
    goTo(7);
  };

  return (
    <StepFrame
      step={6}
      title={t.title}
      intro={t.intro}
      onSubmit={submit}
      nextLabel={selected.length === 0 ? de.assessment.skip : de.assessment.next}
    >
      <div className="-mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-neutral-500" aria-live="polite">
          {t.counter(selected.length)}
        </p>
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="text-sm font-medium text-accent underline"
        >
          {showAll ? t.showFitting : t.showAll}
        </button>
      </div>

      {groups.length === 0 ? (
        <p className="text-neutral-600">{t.empty}</p>
      ) : (
        groups.map((group) => (
          <section key={group.position} className="flex flex-col gap-2">
            <h2 className="font-semibold">{group.positionNameDe}</h2>
            <div className="flex flex-wrap gap-2">
              {group.techniques.map((technique) => (
                <ChoiceButton
                  key={technique.slug}
                  selected={selected.includes(technique.slug)}
                  onClick={() => setSelected((current) => toggle(current, technique.slug))}
                  className="rounded-full"
                >
                  {technique.nameDe}
                  {showAll && (
                    <span className="ml-1.5 text-xs opacity-70">
                      {de.assessment.levels[technique.level]}
                    </span>
                  )}
                </ChoiceButton>
              ))}
            </div>
          </section>
        ))
      )}
    </StepFrame>
  );
}
