import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, PenLine, X, Wrench } from "lucide-react";
import { PageHeader, Panel, EmptyState, Note } from "@/components/app/kit";
import { LessonPlanEditor } from "@/components/app/LessonPlanEditor";
import { Button } from "@/components/ui/button";
import { useLesson } from "@/lib/lesson-store";
import { DOMAINS, RATING_SCALE } from "@/lib/trace-r";
import { getIndicatorResult, type RecommendationStatus } from "@/lib/evaluation";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/review")({
  head: () =>
    pageHead(
      "Teacher Review & Revision",
      "Review TRACE–R evidence, decide on recommendations, and save a separate teacher-revised lesson.",
    ),
  component: Review,
});

const decisionOptions: { status: RecommendationStatus; label: string; icon: typeof Check }[] = [
  { status: "accepted", label: "Accept", icon: Check },
  { status: "rejected", label: "Reject", icon: X },
  { status: "manuallyAddressed", label: "Manually addressed", icon: Wrench },
];

function Review() {
  const { config, original, originalEvaluation, revised, decisions, setDecision, saveRevision } =
    useLesson();
  if (!config || !original || !originalEvaluation) {
    return (
      <>
        <PageHeader
          eyebrow="Step 5"
          title="Teacher Review & Revision"
          description="Read the draft alongside its TRACE–R feedback, then edit it using your professional judgement."
        />
        <EmptyState
          icon={<PenLine className="h-6 w-6" />}
          title="Evaluation required before revision"
          body="Generate the original lesson and run its TRACE–R evaluation so your decisions stay connected to evidence."
          cta={{ to: "/evaluation", label: "Open TRACE–R Evaluation Engine" }}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Step 5"
        title="Teacher Review & Revision"
        description="Review every score, evidence excerpt and recommendation. Accept, reject or mark each recommendation manually addressed, then save your own version."
        actions={
          <Link
            to="/reports"
            className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Reassess & compare
          </Link>
        }
      />
      <div className="space-y-8">
        <Note>
          Recommendation decisions record your professional judgement; accepting one does not
          silently rewrite the lesson. Make the actual edits below and mark items manually addressed
          where appropriate.
        </Note>
        <div className="space-y-5">
          {DOMAINS.map((domain) => (
            <Panel key={domain.id} title={domain.name}>
              <div className="space-y-4">
                {domain.indicators.map((indicator) => {
                  const result = getIndicatorResult(originalEvaluation, indicator.id);
                  if (!result) return null;
                  const decision = decisions[indicator.id];
                  return (
                    <article key={indicator.id} className="rounded-lg border p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-semibold text-primary">
                          {indicator.id} · {indicator.name}
                        </h3>
                        <span className="rounded-full bg-teal-soft px-3 py-1 text-xs font-semibold text-accent">
                          {result.score} ·{" "}
                          {RATING_SCALE.find((rating) => rating.value === result.score)?.label}
                        </span>
                      </div>
                      <div className="mt-3 grid gap-3 text-sm leading-relaxed md:grid-cols-2">
                        <div className="md:col-span-2">
                          <span className="font-semibold text-primary">Evidence: </span>
                          {result.evidenceMissing ? (
                            <span className="italic text-muted-foreground">
                              Missing in the lesson.
                            </span>
                          ) : (
                            <span className="text-muted-foreground">“{result.evidence}”</span>
                          )}
                        </div>
                        <p>
                          <span className="font-semibold text-primary">Explanation: </span>
                          <span className="text-muted-foreground">{result.explanation}</span>
                        </p>
                        <p>
                          <span className="font-semibold text-primary">Weakness: </span>
                          <span className="text-muted-foreground">{result.weakness}</span>
                        </p>
                        <p className="rounded-md bg-teal-soft p-3 md:col-span-2">
                          <span className="font-semibold text-primary">Recommendation: </span>
                          {result.recommendation}
                        </p>
                      </div>
                      <div
                        className="mt-3 flex flex-wrap items-center gap-2"
                        aria-label={`Decision for ${indicator.id} ${indicator.name}`}
                      >
                        {decisionOptions.map(({ status, label, icon: Icon }) => (
                          <Button
                            key={status}
                            type="button"
                            size="sm"
                            variant={decision?.status === status ? "default" : "outline"}
                            aria-pressed={decision?.status === status}
                            onClick={() =>
                              setDecision(indicator.id, {
                                status,
                                updatedAt: new Date().toISOString(),
                              })
                            }
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden />
                            {label}
                          </Button>
                        ))}
                        {decision && (
                          <span className="text-xs text-muted-foreground">
                            Saved {new Date(decision.updatedAt).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </Panel>
          ))}
        </div>
        <LessonPlanEditor
          key={original.createdAt}
          initialPlan={revised?.plan ?? original.plan}
          initialRationale={revised?.rationale ?? ""}
          duration={config.duration}
          onSave={saveRevision}
        />
        <Note>
          The original generated lesson, original evaluation and critical findings remain preserved.
          Browser storage is local to this device and browser, not permanent server storage.
        </Note>
      </div>
    </>
  );
}
