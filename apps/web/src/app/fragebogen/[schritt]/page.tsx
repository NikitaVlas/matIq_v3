import { ASSESSMENT_STEP_COUNT } from "@matiq/contracts";
import { AssessmentStep } from "@/components/assessment/assessment-step";

// Steps 1–7 are known up front; any other value (e.g. /fragebogen/9) is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: ASSESSMENT_STEP_COUNT }, (_, i) => ({ schritt: String(i + 1) }));
}

export default async function AssessmentStepPage({ params }: PageProps<"/fragebogen/[schritt]">) {
  const { schritt } = await params;
  const step = Number(schritt) as 1 | 2 | 3 | 4 | 5 | 6 | 7;
  return <AssessmentStep step={step} />;
}
