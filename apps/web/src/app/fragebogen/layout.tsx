import type { AssessmentOptionsResponse } from "@matiq/contracts";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AssessmentProvider } from "@/components/assessment/assessment-context";
import { de } from "@/i18n/de";
import { getAssessmentOptions } from "@/lib/api";

export const metadata: Metadata = {
  title: de.assessment.title,
  description: de.assessment.description,
};

// Options come from the API at request time (cached 5 min), never at build time.
export const dynamic = "force-dynamic";

export default async function AssessmentLayout({ children }: { children: ReactNode }) {
  let options: AssessmentOptionsResponse | null = null;
  try {
    options = await getAssessmentOptions();
  } catch (error) {
    console.error("Failed to load assessment options", error);
  }

  if (!options) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
      >
        {de.assessment.optionsFailed}
      </p>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <AssessmentProvider options={options}>{children}</AssessmentProvider>
    </div>
  );
}
