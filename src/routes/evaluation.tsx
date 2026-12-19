import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AlertCircle, ClipboardCheck, LoaderCircle } from "lucide-react";
import { PageHeader, Panel, EmptyState, Note } from "@/components/app/kit";
import { ConfigSummary } from "@/components/app/ConfigSummary";
import { EvaluationDetails, ScoreSummary } from "@/components/app/EvaluationResults";
import { Button } from "@/components/ui/button";
import { useLesson } from "@/lib/lesson-store";
import { DOMAINS, RATING_SCALE, BAND_EXPECTATIONS, bandForGrade } from "@/lib/trace-r";
import { evaluateLessonWithTraceR } from "@/lib/lesson-evaluation.functions";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/evaluation")({
  head: () =>
    pageHead(
      "TRACE–R Evaluation Engine",
      "Evaluate an actual AI-generated lesson against 24 TRACE–R indicators with grounded evidence and critical-error safeguards.",
    ),
  component: Evaluation,
});

function Evaluation() {
  const {
    config,
    original,
    originalEvaluation,
    saveOriginalEvaluation,
    aiTask,
    aiErrors,
    runAiTask,
  } = useLesson();
  const runEvaluation = useServerFn(evaluateLessonWithTraceR);
  const loading = aiTask === "evaluation";
  const failure = aiErrors.evaluation;

  const evaluate = () => {
    if (!config || !original) return;
    const plan = original.plan;
    void runAiTask(
      "evaluation",
      "The evaluation request could not be completed. Please try again; no scores or findings were substituted.",
      async () => {
        const result = await runEvaluation({ data: { config, plan } });
        if (!result.ok) return result;
        return saveOriginalEvaluation(result.evaluation, plan)
          ? { ok: true }
          : {
              ok: false,
              error:
                "The lesson changed while it was being evaluated, so this result was not saved. Run the evaluation again for the current lesson.",
              retryable: true,
            };
      },
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Step 3"
        title="TRACE–R Evaluation Engine"
        description="Gemini assesses the saved original lesson against six domains and 24 observable indicators, with explicit evidence and recommendations."
        actions={
          config && original ? (
            <Button onClick={evaluate} disabled={aiTask !== null}>
              {loading ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <ClipboardCheck className="h-4 w-4" aria-hidden />
              )}
              {loading
                ? "Evaluating…"
                : originalEvaluation
                  ? "Run evaluation again"
                  : "Run TRACE–R evaluation"}
            </Button>
          ) : undefined
        }
      />
      {!original || !config ? (
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="Generate a lesson before evaluation"
          body="TRACE–R evaluates the actual saved original lesson, never a sample or placeholder."
          cta={{ to: "/designer", label: "Open AI Lesson Designer" }}
        />
      ) : (
        <div className="space-y-6">
          <ConfigSummary c={config} />
          <p className="text-sm text-muted-foreground">
            Developmental expectations:{" "}
            <span className="font-semibold text-accent">
              {BAND_EXPECTATIONS[bandForGrade(config.grade)].label}
            </span>
          </p>
          <Panel title="Four-point rating scale">
            <ul className="flex flex-wrap gap-2 text-sm">
              {RATING_SCALE.map((rating) => (
                <li key={rating.value} className="rounded-md bg-muted px-3 py-1.5">
                  <span className="font-semibold">{rating.value}</span> · {rating.label}
                </li>
              ))}
            </ul>
          </Panel>
          <div aria-live="polite" aria-busy={loading}>
            {loading && (
              <div
                role="status"
                className="flex items-center gap-3 rounded-lg bg-teal-soft p-5 text-sm"
              >
                <LoaderCircle className="h-5 w-5 animate-spin text-accent" aria-hidden />
                <span>
                  Gemini is reviewing all 24 indicators and checking separately for serious issues.
                  This may take a little while.
                </span>
              </div>
            )}
            {failure && !loading && (
              <div
                role="alert"
                className="flex gap-3 rounded-lg border border-destructive p-4 text-sm"
              >
                <AlertCircle className="h-5 w-5 shrink-0 text-destructive" aria-hidden />
                <div>
                  <p className="font-semibold text-destructive">Evaluation was not accepted</p>
                  <p className="mt-1 text-muted-foreground">{failure.message}</p>
                  {originalEvaluation && (
                    <p className="mt-1 text-muted-foreground">
                      Your previous accepted evaluation is still shown below.
                    </p>
                  )}
                  {failure.retryable && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={evaluate}
                      disabled={aiTask !== null}
                    >
                      Try again
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
          {originalEvaluation ? (
            <>
              <ScoreSummary evaluation={originalEvaluation} />
              <EvaluationDetails evaluation={originalEvaluation} />
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/critical-errors"
                  className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                >
                  Review critical errors
                </Link>
                <Link
                  to="/review"
                  className="inline-flex rounded-md border bg-card px-4 py-2 text-sm font-medium text-primary"
                >
                  Review & revise lesson
                </Link>
              </div>
            </>
          ) : (
            !loading && (
              <Panel title="No evaluation yet">
                <p className="text-sm text-muted-foreground">
                  Run the evaluation to receive a score, evidence, explanation, weakness and
                  practical recommendation for every indicator.
                </p>
              </Panel>
            )
          )}
          <Note>
            The initial research-backed implementation is science-focused. Scores are preliminary
            AI-assisted judgements, not validated measures of effectiveness, and require teacher
            verification for every subject.
          </Note>
        </div>
      )}
    </>
  );
}
