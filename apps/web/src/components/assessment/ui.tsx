"use client";

import { ASSESSMENT_STEP_COUNT } from "@matiq/contracts";
import Link from "next/link";
import type { FormEvent, ReactNode } from "react";
import { de } from "@/i18n/de";

/** Big tap target that toggles; aria-pressed carries the state for screen readers. */
export function ChoiceButton({
  selected,
  onClick,
  children,
  label,
  className = "",
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  /** Accessible name when the visible text alone is ambiguous (e.g. "3"). */
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={onClick}
      className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
        selected
          ? "border-accent bg-accent text-white"
          : "border-neutral-300 bg-white hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function Question({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 font-semibold">{title}</legend>
      {hint && <p className="-mt-2 text-sm text-neutral-500">{hint}</p>}
      {children}
    </fieldset>
  );
}

/**
 * Frame of every step: progress, title, content and a footer that sticks to the bottom of the
 * screen on phones, so "Weiter" is always reachable with the thumb.
 */
export function StepFrame({
  step,
  title,
  intro,
  error,
  onSubmit,
  secondaryAction,
  nextLabel = de.assessment.next,
  children,
}: {
  step: number;
  title: string;
  intro?: string;
  error?: string | null;
  onSubmit: () => void;
  secondaryAction?: ReactNode;
  nextLabel?: string;
  children: ReactNode;
}) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-neutral-500">
          {de.assessment.progress(step, ASSESSMENT_STEP_COUNT)}
        </p>
        <div
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={ASSESSMENT_STEP_COUNT}
          aria-valuenow={step}
          aria-label={de.assessment.progress(step, ASSESSMENT_STEP_COUNT)}
          className="h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800"
        >
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${(step / ASSESSMENT_STEP_COUNT) * 100}%` }}
          />
        </div>
        <h1 className="mt-2 text-2xl font-bold">{title}</h1>
        {intro && <p className="text-neutral-700 dark:text-neutral-300">{intro}</p>}
      </header>

      <div className="flex flex-col gap-8">{children}</div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
        >
          {error}
        </p>
      )}

      <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-3 border-t border-neutral-200 bg-neutral-50/95 px-4 py-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
        {step > 1 ? (
          <Link
            href={`/fragebogen/${step - 1}`}
            className="min-h-11 content-center px-2 text-sm font-medium text-neutral-600 dark:text-neutral-400"
          >
            {de.assessment.back}
          </Link>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          {secondaryAction}
          <button
            type="submit"
            className="min-h-11 rounded-lg bg-accent px-6 font-semibold text-white hover:bg-accent-strong"
          >
            {nextLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
