"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { de } from "@/i18n/de";
import { firstIncompleteStep } from "@/lib/assessment";
import { useAssessment } from "./assessment-context";
import { Step7 } from "./step-summary";
import { Step1, Step2, Step3 } from "./steps-basics";
import { Step4, Step5, Step6 } from "./steps-techniques";

const STEPS = { 1: Step1, 2: Step2, 3: Step3, 4: Step4, 5: Step5, 6: Step6, 7: Step7 } as const;

/**
 * Renders one step once the local draft is loaded. A step can only be opened when all
 * earlier steps are answered (e.g. after a reload or a shared link); otherwise the user is
 * sent to the first unanswered step.
 */
export function AssessmentStep({ step }: { step: keyof typeof STEPS }) {
  const { hydrated, draft } = useAssessment();
  const router = useRouter();
  const allowedUpTo = firstIncompleteStep(draft);
  const allowed = hydrated && step <= allowedUpTo;

  useEffect(() => {
    if (hydrated && step > allowedUpTo) router.replace(`/fragebogen/${allowedUpTo}`);
  }, [hydrated, step, allowedUpTo, router]);

  if (!allowed) return <p className="text-neutral-500">{de.assessment.loading}</p>;

  const Step = STEPS[step];
  return <Step />;
}
