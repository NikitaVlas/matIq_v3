"use client";

import {
  AssessmentStep1Schema,
  AssessmentStep2Schema,
  AssessmentStep3Schema,
  type Belt,
  BELTS,
  GI_MODES,
  type GiMode,
  type Goal,
  GOALS,
  MAX_FOCUS_NOTE_LENGTH,
  MAX_SESSIONS_PER_WEEK,
  MAX_STRIPES,
  MIN_SESSIONS_PER_WEEK,
  TRAINING_YEARS,
  type TrainingYears,
} from "@matiq/contracts";
import { useState } from "react";
import { de } from "@/i18n/de";
import { toggle } from "@/lib/assessment";
import { useAssessment } from "./assessment-context";
import { ChoiceButton, Question, StepFrame } from "./ui";
import { useGoToStep } from "./use-go-to-step";

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const BELT_SWATCH: Record<Belt, string> = {
  white: "bg-white border border-neutral-300",
  blue: "bg-blue-600",
  purple: "bg-purple-600",
  brown: "bg-amber-800",
  black: "bg-neutral-900 border border-neutral-600",
};

export function Step1() {
  const { draft, saveStep } = useAssessment();
  const goTo = useGoToStep();
  const saved = draft?.steps[1];
  const [belt, setBelt] = useState<Belt | undefined>(saved?.belt);
  const [stripes, setStripes] = useState<number | undefined>(saved?.stripes);
  const [trainingYears, setTrainingYears] = useState<TrainingYears | undefined>(
    saved?.trainingYears,
  );
  const [error, setError] = useState<string | null>(null);
  const t = de.assessment.steps[1];

  const submit = () => {
    const result = AssessmentStep1Schema.safeParse({ belt, stripes, trainingYears });
    if (!result.success) return setError(t.error);
    saveStep(1, result.data);
    goTo(2);
  };

  return (
    <StepFrame step={1} title={t.title} error={error} onSubmit={submit}>
      <Question title={t.belt}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {BELTS.map((b) => (
            <ChoiceButton
              key={b}
              selected={belt === b}
              onClick={() => setBelt(b)}
              label={de.assessment.belts[b]}
            >
              <span className="flex items-center gap-2">
                <span aria-hidden className={`h-3 w-6 rounded-sm ${BELT_SWATCH[b]}`} />
                {de.assessment.belts[b]}
              </span>
            </ChoiceButton>
          ))}
        </div>
      </Question>

      <Question title={t.stripes}>
        <div className="grid grid-cols-5 gap-2">
          {range(0, MAX_STRIPES).map((n) => (
            <ChoiceButton
              key={n}
              selected={stripes === n}
              onClick={() => setStripes(n)}
              label={de.assessment.stripes(n)}
            >
              {n}
            </ChoiceButton>
          ))}
        </div>
      </Question>

      <Question title={t.years}>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {TRAINING_YEARS.map((y) => (
            <ChoiceButton
              key={y}
              selected={trainingYears === y}
              onClick={() => setTrainingYears(y)}
            >
              {de.assessment.trainingYears[y]}
            </ChoiceButton>
          ))}
        </div>
      </Question>
    </StepFrame>
  );
}

export function Step2() {
  const { draft, saveStep } = useAssessment();
  const goTo = useGoToStep();
  const saved = draft?.steps[2];
  const [sessionsPerWeek, setSessions] = useState<number | undefined>(saved?.sessionsPerWeek);
  const [giPreference, setGi] = useState<GiMode | undefined>(saved?.giPreference);
  const [error, setError] = useState<string | null>(null);
  const t = de.assessment.steps[2];

  const submit = () => {
    const result = AssessmentStep2Schema.safeParse({ sessionsPerWeek, giPreference });
    if (!result.success) return setError(t.error);
    saveStep(2, result.data);
    goTo(3);
  };

  return (
    <StepFrame step={2} title={t.title} error={error} onSubmit={submit}>
      <Question title={t.sessions}>
        <div className="grid grid-cols-6 gap-2">
          {range(MIN_SESSIONS_PER_WEEK, MAX_SESSIONS_PER_WEEK).map((n) => (
            <ChoiceButton
              key={n}
              selected={sessionsPerWeek === n}
              onClick={() => setSessions(n)}
              label={de.assessment.sessionsSummary(n)}
            >
              {de.assessment.sessions(n)}
            </ChoiceButton>
          ))}
        </div>
      </Question>

      <Question title={t.gi}>
        <div className="grid grid-cols-3 gap-2">
          {GI_MODES.map((g) => (
            <ChoiceButton key={g} selected={giPreference === g} onClick={() => setGi(g)}>
              {de.assessment.giPreferences[g]}
            </ChoiceButton>
          ))}
        </div>
      </Question>
    </StepFrame>
  );
}

export function Step3() {
  const { draft, saveStep } = useAssessment();
  const goTo = useGoToStep();
  const saved = draft?.steps[3];
  const [goals, setGoals] = useState<Goal[]>(saved?.goals ?? []);
  const [focusNote, setFocusNote] = useState(saved?.focusNote ?? "");
  const [error, setError] = useState<string | null>(null);
  const t = de.assessment.steps[3];

  const submit = () => {
    const result = AssessmentStep3Schema.safeParse({
      goals,
      focusNote: focusNote.trim() ? focusNote : undefined,
    });
    if (!result.success) return setError(t.error);
    saveStep(3, result.data);
    goTo(4);
  };

  return (
    <StepFrame step={3} title={t.title} error={error} onSubmit={submit}>
      <Question title={t.goals} hint={t.goalsHint}>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {GOALS.map((g) => (
            <ChoiceButton
              key={g}
              selected={goals.includes(g)}
              onClick={() => setGoals((current) => toggle(current, g))}
            >
              {de.assessment.goals[g]}
            </ChoiceButton>
          ))}
        </div>
      </Question>

      <label className="flex flex-col gap-2">
        <span className="font-semibold">{t.focus}</span>
        <textarea
          value={focusNote}
          onChange={(e) => setFocusNote(e.target.value.slice(0, MAX_FOCUS_NOTE_LENGTH))}
          placeholder={t.focusPlaceholder}
          rows={3}
          className="rounded-lg border border-neutral-300 bg-white p-3 text-base dark:border-neutral-700 dark:bg-neutral-900"
        />
        <span className="text-right text-xs text-neutral-500">
          {t.charsLeft(MAX_FOCUS_NOTE_LENGTH - focusNote.length)}
        </span>
      </label>
    </StepFrame>
  );
}
