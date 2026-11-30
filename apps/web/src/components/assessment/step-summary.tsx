"use client";

import { ASSESSMENT_RATING_KEYS, ASSESSMENT_STEP_COUNT } from "@matiq/contracts";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { de } from "@/i18n/de";
import { useAssessment } from "./assessment-context";

function Row({ step, label, children }: { step: number; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-neutral-200 py-3 last:border-b-0 dark:border-neutral-800">
      <div className="min-w-0">
        <dt className="text-sm text-neutral-500">{label}</dt>
        <dd className="mt-0.5">{children}</dd>
      </div>
      <Link
        href={`/fragebogen/${step}`}
        className="shrink-0 text-sm font-medium text-accent underline"
      >
        {de.assessment.change}
      </Link>
    </div>
  );
}

export function Step7() {
  const { draft, options, reset } = useAssessment();
  const router = useRouter();
  const [showSoon, setShowSoon] = useState(false);
  const a = de.assessment;
  const t = a.steps[7];

  // The page guard only renders this step once steps 1–6 are answered.
  const s1 = draft?.steps[1];
  const s2 = draft?.steps[2];
  const s3 = draft?.steps[3];
  const s4 = draft?.steps[4];
  const s5 = draft?.steps[5];
  const s6 = draft?.steps[6];
  if (!s1 || !s2 || !s3 || !s4 || !s5 || !s6) return null;

  const techniqueName = (slug: string) =>
    options.techniques.find((o) => o.slug === slug)?.nameDe ?? slug;
  const positionName = (slug: string) =>
    options.positions.find((p) => p.slug === slug)?.nameDe ?? slug;
  const unknownCount = s4.ratings.filter((r) => r.rating === null).length;

  const restart = () => {
    if (!window.confirm(a.restartConfirm)) return;
    reset();
    router.push("/fragebogen/1");
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-neutral-500">
          {a.progress(ASSESSMENT_STEP_COUNT, ASSESSMENT_STEP_COUNT)}
        </p>
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <p className="text-neutral-700 dark:text-neutral-300">{t.intro}</p>
      </header>

      <dl className="rounded-xl border border-neutral-200 bg-white px-4 dark:border-neutral-800 dark:bg-neutral-900">
        <Row step={1} label={a.steps[1].title}>
          {a.belts[s1.belt]} · {a.stripes(s1.stripes)} · {a.trainingYears[s1.trainingYears]}
        </Row>
        <Row step={2} label={a.steps[2].title}>
          {a.sessionsSummary(s2.sessionsPerWeek)} · {a.giPreferences[s2.giPreference]}
        </Row>
        <Row step={3} label={a.steps[3].title}>
          {s3.goals.map((g) => a.goals[g]).join(", ")}
          {s3.focusNote && (
            <span className="mt-1 block text-sm text-neutral-600 italic dark:text-neutral-400">
              „{s3.focusNote}“
            </span>
          )}
        </Row>
        <Row step={4} label={a.steps[4].title}>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-0.5 text-sm sm:grid-cols-2">
            {ASSESSMENT_RATING_KEYS.map((k) => {
              const rating = s4.ratings.find(
                (r) => r.position === k.position && r.perspective === k.perspective,
              )?.rating;
              return (
                <li key={`${k.position}:${k.perspective}`} className="flex justify-between gap-2">
                  <span>
                    {positionName(k.position)}
                    {k.perspective !== "neutral" && ` ${a.perspectives[k.perspective]}`}
                  </span>
                  <span className="tabular-nums text-neutral-600 dark:text-neutral-400">
                    {rating ?? "–"}
                  </span>
                </li>
              );
            })}
          </ul>
          {unknownCount > 0 && (
            <span className="mt-1 block text-xs text-neutral-500">
              {t.ratingsUnknown(unknownCount)}
            </span>
          )}
        </Row>
        <Row step={5} label={a.steps[5].title}>
          {s5.favoriteSubmissions.length > 0
            ? s5.favoriteSubmissions.map(techniqueName).join(", ")
            : a.none}
        </Row>
        <Row step={6} label={a.steps[6].title}>
          {t.knownCount(s6.knownTechniques.length)}
        </Row>
      </dl>

      <p className="text-sm text-neutral-500">{a.storageHint}</p>

      {showSoon && (
        <p
          role="status"
          className="rounded-lg border border-neutral-300 bg-white p-3 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        >
          {t.createSoon}
        </p>
      )}

      <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-3 border-t border-neutral-200 bg-neutral-50/95 px-4 py-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
        <button
          type="button"
          onClick={restart}
          className="min-h-11 px-2 text-sm font-medium text-neutral-600 dark:text-neutral-400"
        >
          {a.restart}
        </button>
        {/* Account creation + roadmap come with authentication (phase 2, step 8). */}
        <button
          type="button"
          onClick={() => setShowSoon(true)}
          className="min-h-11 rounded-lg bg-accent px-6 font-semibold text-white hover:bg-accent-strong"
        >
          {t.create}
        </button>
      </div>
    </div>
  );
}
