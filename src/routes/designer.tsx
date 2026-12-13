import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { PageHeader, Panel, NotConnected, EmptyState } from "@/components/app/kit";
import { ConfigSummary } from "@/components/app/ConfigSummary";
import { Button } from "@/components/ui/button";
import { useLesson } from "@/lib/lesson-store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/designer")({
  head: () => pageHead("AI Lesson Designer", "Generate a draft lesson plan in any subject from your configured learning outcome."),
  component: Designer,
});

const SECTIONS = ["Learning objectives & success criteria", "Prior knowledge activation", "Main teaching sequence", "Learner activities", "Formative checks", "Differentiation & language support", "Materials & safety", "Exit task"];

function Designer() {
  const { config } = useLesson();
  return (
    <>
      <PageHeader eyebrow="Step 2" title="AI Lesson Designer" description="GenAI will draft a complete lesson plan from your configuration. You stay in control: every draft goes through TRACE–R and your review." />
      {!config ? <EmptyState icon={<Sparkles className="h-6 w-6" />} title="Configure a lesson first" body="The designer needs your grade, subject and exact learning outcome." cta={{ to: "/studio", label: "Open Design Studio" }} /> : (
        <div className="space-y-6">
          <NotConnected feature="AI lesson generation" detail="No GenAI model is connected yet, so no lesson can be generated. The button below is disabled until it is." />
          <ConfigSummary c={config} />
          <Panel title="Lesson draft" aside={<Button disabled><Sparkles className="h-4 w-4" /> Generate lesson</Button>}>
            <p className="mb-4 text-sm text-muted-foreground">A generated lesson will contain these sections:</p>
            <ol className="grid gap-3 sm:grid-cols-2">
              {SECTIONS.map((s, i) => (
                <li key={s} className="rounded-lg border border-dashed p-4">
                  <p className="text-sm font-semibold text-primary">{i + 1}. {s}</p>
                  <div className="mt-3 space-y-2" aria-hidden><div className="h-2 w-full rounded bg-muted" /><div className="h-2 w-2/3 rounded bg-muted" /></div>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      )}
    </>
  );
}
