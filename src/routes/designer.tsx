import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Clock3, LoaderCircle, Sparkles } from "lucide-react";
import { PageHeader, Panel, EmptyState } from "@/components/app/kit";
import { ConfigSummary } from "@/components/app/ConfigSummary";
import { Button } from "@/components/ui/button";
import { useLesson } from "@/lib/lesson-store";
import { generateLessonPlan, type LessonPlan } from "@/lib/lesson-generation.functions";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/designer")({
  head: () =>
    pageHead(
      "AI Lesson Designer",
      "Generate a complete, structured lesson plan from your saved Instructional Design Studio configuration using Google Gemini.",
    ),
  component: Designer,
});

type GenerationStatus = "idle" | "loading" | "success" | "error";

function Designer() {
  const { config } = useLesson();
  const runGeneration = useServerFn(generateLessonPlan);
  const [status, setStatus] = useState<GenerationStatus>("idle");
  const [plan, setPlan] = useState<LessonPlan | null>(null);
  const [model, setModel] = useState("");
  const [error, setError] = useState("");

  const generate = async () => {
    if (!config || status === "loading") return;
    setStatus("loading");
    setError("");
    try {
      const result = await runGeneration({ data: config });
      if (!result.ok) {
        setStatus("error");
        setError(result.error);
        return;
      }
      setPlan(result.plan);
      setModel(result.model);
      setStatus("success");
    } catch {
      setStatus("error");
      setError(
        "The lesson request could not be completed. Check your saved configuration and try again; no lesson content was substituted.",
      );
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Step 2"
        title="AI Lesson Designer"
        description="Generate a complete lesson draft from your saved configuration. Review the AI-generated content carefully before using it with learners."
      />
      {!config ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="Configure a lesson first"
          body="The designer needs your grade, subject and exact learning outcome."
          cta={{ to: "/studio", label: "Open Design Studio" }}
        />
      ) : (
        <div className="space-y-6">
          <ConfigSummary c={config} />
          <Panel
            title="Lesson generation"
            aside={
              <Button onClick={generate} disabled={status === "loading"}>
                {status === "loading" ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <Sparkles className="h-4 w-4" aria-hidden />
                )}
                {status === "loading"
                  ? "Generating lesson…"
                  : plan
                    ? "Regenerate lesson"
                    : "Generate lesson"}
              </Button>
            }
          >
            <div aria-live="polite" aria-busy={status === "loading"}>
              {status === "idle" && (
                <div className="rounded-lg border border-dashed px-5 py-8 text-center">
                  <Sparkles className="mx-auto mb-3 h-6 w-6 text-accent" aria-hidden />
                  <p className="font-medium text-primary">Your saved configuration is ready.</p>
                  <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
                    Select Generate lesson to send this configuration securely to Google Gemini. No
                    draft is shown until a real response has been validated.
                  </p>
                </div>
              )}
              {status === "loading" && (
                <div
                  role="status"
                  className="flex items-center gap-3 rounded-lg bg-teal-soft p-5 text-sm text-primary"
                >
                  <LoaderCircle className="h-5 w-5 shrink-0 animate-spin text-accent" aria-hidden />
                  <div>
                    <p className="font-semibold">Gemini is drafting your lesson</p>
                    <p className="mt-1 text-muted-foreground">
                      This can take a little while. The lesson will appear after its structure and
                      timing have been validated.
                    </p>
                  </div>
                </div>
              )}
              {status === "error" && (
                <div
                  role="alert"
                  className="flex gap-3 rounded-lg border border-destructive bg-card p-4 text-sm"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden />
                  <div>
                    <p className="font-semibold text-destructive">Lesson generation failed</p>
                    <p className="mt-1 text-muted-foreground">{error}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      No mock or partial lesson content has been substituted.
                    </p>
                  </div>
                </div>
              )}
              {status === "success" && plan && (
                <div
                  role="status"
                  className="flex gap-3 rounded-lg bg-teal-soft p-4 text-sm text-primary"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
                  <div>
                    <p className="font-semibold">Lesson generated and validated</p>
                    <p className="mt-1 text-muted-foreground">
                      Model: <span className="font-mono text-xs">{model}</span>. Review all content
                      for accuracy and suitability before teaching.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Panel>
          {plan && status === "success" && (
            <LessonPlanView plan={plan} duration={config.duration} />
          )}
        </div>
      )}
    </>
  );
}

function TextList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-sm leading-relaxed">
      {items.map((item, index) => (
        <li key={`${index}-${item}`} className="flex gap-2">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function LessonSection({
  title,
  minutes,
  children,
}: {
  title: string;
  minutes?: number;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-primary">{title}</h2>
        {minutes !== undefined && (
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-1 text-xs font-semibold text-accent">
            <Clock3 className="h-3.5 w-3.5" aria-hidden />
            {minutes} min
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

function LessonPlanView({ plan, duration }: { plan: LessonPlan; duration: number }) {
  return (
    <article className="space-y-5">
      <header className="rounded-xl border bg-card p-6 shadow-card">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          Generated lesson draft
        </p>
        <h2 className="text-2xl font-semibold text-primary">{plan.title}</h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">{plan.overview}</p>
      </header>
      <div className="grid gap-5 lg:grid-cols-2">
        <LessonSection title="Learning objectives">
          <TextList items={plan.learningObjectives} />
        </LessonSection>
        <LessonSection title="Prior knowledge activation">
          <TextList items={plan.priorKnowledge} />
        </LessonSection>
      </div>
      <LessonSection title="Introduction" minutes={plan.introduction.minutes}>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Teacher actions</h3>
            <TextList items={plan.introduction.teacherActions} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Student actions</h3>
            <TextList items={plan.introduction.studentActions} />
          </div>
        </div>
      </LessonSection>
      <LessonSection title="Teacher explanation" minutes={plan.teacherExplanation.minutes}>
        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Key ideas</h3>
            <TextList items={plan.teacherExplanation.keyIdeas} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Examples</h3>
            <TextList items={plan.teacherExplanation.examples} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Checks for understanding</h3>
            <TextList items={plan.teacherExplanation.checksForUnderstanding} />
          </div>
        </div>
      </LessonSection>
      <LessonSection title="Student activities">
        <div className="space-y-4">
          {plan.studentActivities.map((activity, index) => (
            <div key={`${index}-${activity.name}`} className="rounded-lg border p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-primary">{activity.name}</h3>
                <span className="text-xs font-medium text-muted-foreground">
                  {activity.minutes} min · {activity.grouping}
                </span>
              </div>
              <TextList items={activity.instructions} />
              <p className="mt-3 rounded-md bg-teal-soft p-3 text-sm">
                <span className="font-semibold text-primary">Evidence of learning: </span>
                {activity.evidenceOfLearning}
              </p>
            </div>
          ))}
        </div>
      </LessonSection>
      <div className="grid gap-5 lg:grid-cols-2">
        <LessonSection title="Resources">
          <TextList items={plan.resources} />
        </LessonSection>
        <LessonSection title={`Lesson timing · ${duration} minutes`}>
          <ol className="space-y-2">
            {plan.timing.map((item, index) => (
              <li
                key={`${index}-${item.phase}`}
                className="flex items-center justify-between gap-4 border-b pb-2 text-sm last:border-0"
              >
                <span>{item.phase}</span>
                <span className="shrink-0 font-semibold text-accent">{item.minutes} min</span>
              </li>
            ))}
          </ol>
        </LessonSection>
      </div>
      <LessonSection title="Formative assessment">
        <div className="grid gap-4 md:grid-cols-2">
          {plan.formativeAssessment.map((item, index) => (
            <div key={`${index}-${item.moment}`} className="rounded-lg border p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                {item.moment}
              </p>
              <p className="mt-2 text-sm font-semibold text-primary">{item.questionOrTask}</p>
              <p className="mt-3 text-sm">
                <span className="font-semibold">Look for: </span>
                {item.lookFor}
              </p>
              <p className="mt-2 text-sm">
                <span className="font-semibold">Feedback: </span>
                {item.feedbackMove}
              </p>
            </div>
          ))}
        </div>
      </LessonSection>
      <LessonSection title="Differentiation and language support">
        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Readiness support</h3>
            <TextList items={plan.differentiation.readinessSupport} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Extension</h3>
            <TextList items={plan.differentiation.extension} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Language support</h3>
            <TextList items={plan.differentiation.languageSupport} />
          </div>
        </div>
      </LessonSection>
      <LessonSection title="Exit ticket">
        <p className="text-base font-medium text-primary">{plan.exitTicket.task}</p>
        <p className="mt-3 text-sm">
          <span className="font-semibold">Expected evidence: </span>
          {plan.exitTicket.expectedEvidence}
        </p>
        <h3 className="mb-2 mt-4 text-sm font-semibold text-primary">Success criteria</h3>
        <TextList items={plan.exitTicket.successCriteria} />
      </LessonSection>
    </article>
  );
}
