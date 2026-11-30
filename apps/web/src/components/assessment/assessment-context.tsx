"use client";

import type {
  AssessmentAnswerStep,
  AssessmentDraft,
  AssessmentOptionsResponse,
} from "@matiq/contracts";
import { createContext, type ReactNode, use, useMemo, useSyncExternalStore } from "react";
import { type StepAnswers, withStepAnswers } from "@/lib/assessment";
import {
  clearDraft,
  getServerSnapshot,
  getSnapshot,
  parseDraft,
  SERVER_SNAPSHOT,
  subscribe,
  writeDraft,
} from "@/lib/assessment-storage";

interface AssessmentContextValue {
  options: AssessmentOptionsResponse;
  /** False during server rendering / hydration, when localStorage is not readable yet. */
  hydrated: boolean;
  draft: AssessmentDraft | null;
  saveStep: <S extends AssessmentAnswerStep>(step: S, answers: StepAnswers<S>) => void;
  reset: () => void;
}

const AssessmentContext = createContext<AssessmentContextValue | null>(null);

export function AssessmentProvider({
  options,
  children,
}: {
  options: AssessmentOptionsResponse;
  children: ReactNode;
}) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = raw !== SERVER_SNAPSHOT;
  const draft = useMemo(() => parseDraft(raw), [raw]);

  const value = useMemo<AssessmentContextValue>(
    () => ({
      options,
      hydrated,
      draft,
      saveStep: (step, answers) => writeDraft(withStepAnswers(draft, step, answers, new Date())),
      reset: clearDraft,
    }),
    [options, hydrated, draft],
  );

  return <AssessmentContext value={value}>{children}</AssessmentContext>;
}

export function useAssessment(): AssessmentContextValue {
  const value = use(AssessmentContext);
  if (!value) throw new Error("useAssessment must be used inside <AssessmentProvider>");
  return value;
}
