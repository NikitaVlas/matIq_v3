"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { de } from "@/i18n/de";
import { firstIncompleteStep } from "@/lib/assessment";
import { useAssessment } from "./assessment-context";

export function ResumeAssessment() {
  const { hydrated, draft } = useAssessment();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    const step = draft ? Math.min(draft.currentStep, firstIncompleteStep(draft)) : 1;
    router.replace(`/fragebogen/${step}`);
  }, [hydrated, draft, router]);

  return <p className="text-neutral-500">{de.assessment.loading}</p>;
}
