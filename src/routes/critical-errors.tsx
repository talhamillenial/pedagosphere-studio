import { createFileRoute } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { PageHeader, Panel, EmptyState, Note } from "@/components/app/kit";
import { CriticalIssues } from "@/components/app/CriticalIssues";
import { useLesson } from "@/lib/lesson-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/critical-errors")({
  head: () =>
    pageHead(
      "Critical-Error Review",
      "Review serious lesson-plan concerns separately from TRACE–R numerical scores.",
    ),
  component: CriticalErrorReview,
});

function CriticalErrorReview() {
  const { originalEvaluation, revisedEvaluation } = useLesson();
  return (
    <>
      <PageHeader
        eyebrow="Step 4"
        title="Critical-Error Review"
        description="A dedicated checkpoint for potential scientific, alignment, safety, developmental and privacy concerns before classroom use."
      />
      {!originalEvaluation ? (
        <Panel title="Review queue">
          <EmptyState
            icon={<ShieldAlert className="h-6 w-6" />}
            title="No critical-error review available"
            body="Generate a lesson and run its TRACE–R evaluation first. No findings are invented before then."
            cta={{ to: "/evaluation", label: "Open TRACE–R Evaluation Engine" }}
          />
        </Panel>
      ) : (
        <div className="space-y-10">
          <CriticalIssues issues={originalEvaluation.criticalIssues} title="Original lesson" />
          {revisedEvaluation && (
            <CriticalIssues
              issues={revisedEvaluation.criticalIssues}
              title="Teacher-revised lesson"
            />
          )}
          <Note>
            Only potentially serious concerns are flagged. Ordinary weaknesses remain in the
            indicator feedback, and the absence of a flag is not a guarantee of correctness or
            safety.
          </Note>
        </div>
      )}
    </>
  );
}
