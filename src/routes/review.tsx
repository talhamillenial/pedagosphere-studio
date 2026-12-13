import { createFileRoute } from "@tanstack/react-router";
import { PenLine } from "lucide-react";
import { PageHeader, Panel, NotConnected, EmptyState, Note } from "@/components/app/kit";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DOMAINS } from "@/lib/trace-r";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/review")({
  head: () => pageHead("Teacher Review & Revision", "Review the AI-generated lesson and revise it using TRACE–R feedback."),
  component: Review,
});

function Review() {
  return (
    <>
      <PageHeader eyebrow="Step 5" title="Teacher Review & Revision" description="Read the draft alongside its TRACE–R feedback, then edit it in your own professional judgement." />
      <div className="space-y-6">
        <NotConnected feature="Lesson revision" detail="There is no generated lesson to revise yet. Editing unlocks once AI generation and evaluation are connected." />
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <Panel title="Lesson editor">
            <EmptyState icon={<PenLine className="h-6 w-6" />} title="No draft to review" body="Generate a lesson in the AI Lesson Designer first." cta={{ to: "/designer", label: "Go to AI Lesson Designer" }} />
            <div className="mt-5 space-y-2">
              <Label htmlFor="rationale">Revision rationale</Label>
              <Textarea id="rationale" rows={3} disabled placeholder="Explain what you changed and why…" />
            </div>
            <div className="mt-4 flex justify-end"><Button disabled>Submit revision for reassessment</Button></div>
          </Panel>
          <Panel title="Feedback by domain">
            <ul className="space-y-3 text-sm">{DOMAINS.map((d) => <li key={d.id} className="rounded-md border p-3"><p className="font-semibold text-primary">{d.name}</p><p className="mt-1 text-muted-foreground">Awaiting evaluation</p></li>)}</ul>
            <div className="mt-4"><Note>AI-generated content must be checked by the teacher before classroom use.</Note></div>
          </Panel>
        </div>
      </div>
    </>
  );
}
