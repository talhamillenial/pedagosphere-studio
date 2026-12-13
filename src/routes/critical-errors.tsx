import { createFileRoute } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { PageHeader, Panel, NotConnected, EmptyState, Note } from "@/components/app/kit";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/critical-errors")({
  head: () => pageHead("Critical-Error Review", "Review serious lesson-plan errors identified through the science-focused TRACE–R evaluation implementation."),
  component: CriticalErrorReview,
});

function CriticalErrorReview() {
  return (
    <>
      <PageHeader eyebrow="Step 4" title="Critical-Error Review" description="A dedicated checkpoint for reviewing serious errors before teacher revision. This section is separate from the TRACE–R Evaluation Engine." />
      <div className="space-y-6">
        <NotConnected feature="Critical-error identification" detail="No evaluation model is connected, so no critical errors have been identified. This development placeholder does not report or invent errors." />
        <Panel title="Review queue">
          <EmptyState icon={<ShieldAlert className="h-6 w-6" />} title="No critical-error review available" body="Complete AI lesson generation and TRACE–R evaluation before reviewing critical errors." cta={{ to: "/evaluation", label: "Open TRACE–R Evaluation Engine" }} />
        </Panel>
        <Note>The initial research-backed evaluation implementation is focused on science lesson plans. No validation for other subjects is claimed.</Note>
      </div>
    </>
  );
}
