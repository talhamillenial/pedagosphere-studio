import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AlertCircle, BarChart3, LoaderCircle, Printer } from "lucide-react";
import { PageHeader, Panel, EmptyState, Note } from "@/components/app/kit";
import { Button } from "@/components/ui/button";
import { useLesson } from "@/lib/lesson-store";
import { MAX_DOMAIN_SCORE, MAX_OVERALL_SCORE } from "@/lib/trace-r";
import { compareCriticalIssues, compareEvaluations } from "@/lib/evaluation";
import { evaluateLessonWithTraceR } from "@/lib/lesson-evaluation.functions";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/reports")({
  head: () =>
    pageHead(
      "Reassessment & Reports",
      "Independently reassess the teacher-revised lesson and compare TRACE–R scores and critical findings.",
    ),
  component: Reports,
});

function changeLabel(change: number) {
  return change > 0 ? `+${change}` : String(change);
}

function Reports() {
  const {
    config,
    revised,
    originalEvaluation,
    revisedEvaluation,
    saveRevisedEvaluation,
    aiTask,
    aiErrors,
    runAiTask,
  } = useLesson();
  const runEvaluation = useServerFn(evaluateLessonWithTraceR);
  const loading = aiTask === "reassessment";
  const failure = aiErrors.reassessment;

  const reassess = () => {
    if (!config || !revised) return;
    const plan = revised.plan;
    void runAiTask(
      "reassessment",
      "The reassessment could not be completed. Please try again; no revised scores or findings were substituted.",
      async () => {
        const result = await runEvaluation({ data: { config, plan } });
        if (!result.ok) return result;
        return saveRevisedEvaluation(result.evaluation, plan)
          ? { ok: true }
          : {
              ok: false,
              error:
                "The revised lesson changed while it was being reassessed, so this result was not saved. Run the reassessment again for the current revision.",
              retryable: true,
            };
      },
    );
  };

  if (!config || !revised || !originalEvaluation) {
    return (
      <>
        <PageHeader
          eyebrow="Step 6"
          title="Reassessment & Reports"
          description="Reassess the saved teacher revision independently, then compare it with the preserved original."
        />
        <EmptyState
          icon={<BarChart3 className="h-6 w-6" />}
          title="Save a teacher revision first"
          body="The comparison needs an original evaluation and a separately saved revised lesson."
          cta={{ to: "/review", label: "Open Teacher Review & Revision" }}
        />
      </>
    );
  }

  const comparison = revisedEvaluation
    ? compareEvaluations(originalEvaluation, revisedEvaluation)
    : null;
  const criticalComparison = revisedEvaluation
    ? compareCriticalIssues(originalEvaluation, revisedEvaluation)
    : [];
  const modelDiffers =
    revisedEvaluation &&
    (originalEvaluation.model !== revisedEvaluation.model ||
      originalEvaluation.frameworkVersion !== revisedEvaluation.frameworkVersion);

  return (
    <>
      <PageHeader
        eyebrow="Step 6"
        title="Reassessment & Reports"
        description="Gemini reassesses only the revised lesson. The original evaluation remains preserved for domain, indicator and critical-issue comparison."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button onClick={reassess} disabled={aiTask !== null}>
              {loading ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <BarChart3 className="h-4 w-4" aria-hidden />
              )}
              {loading
                ? "Reassessing…"
                : revisedEvaluation
                  ? "Run reassessment again"
                  : "Reassess revised lesson"}
            </Button>
            {comparison && (
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4" aria-hidden />
                Print / save report
              </Button>
            )}
          </div>
        }
      />
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground">
          Revision saved {new Date(revised.updatedAt).toLocaleString()} · Original evaluation
          preserved from {new Date(originalEvaluation.evaluatedAt).toLocaleString()}
        </p>
        <div aria-live="polite" aria-busy={loading}>
          {loading && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-lg bg-teal-soft p-5 text-sm"
            >
              <LoaderCircle className="h-5 w-5 animate-spin text-accent" aria-hidden />
              Independently evaluating the saved revised lesson against the same 24 indicators…
            </div>
          )}
          {failure && !loading && (
            <div
              role="alert"
              className="flex gap-3 rounded-lg border border-destructive p-4 text-sm"
            >
              <AlertCircle className="h-5 w-5 shrink-0 text-destructive" aria-hidden />
              <div>
                <p className="font-semibold text-destructive">Reassessment was not accepted</p>
                <p className="mt-1 text-muted-foreground">{failure.message}</p>
                {revisedEvaluation && (
                  <p className="mt-1 text-muted-foreground">
                    Your previous accepted reassessment is still shown below.
                  </p>
                )}
                {failure.retryable && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={reassess}
                    disabled={aiTask !== null}
                  >
                    Try again
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
        {!comparison || !revisedEvaluation ? (
          !loading && (
            <Panel title="Comparison not yet available">
              <p className="text-sm text-muted-foreground">
                Run the reassessment to calculate actual before-and-after results. No improvement is
                assumed.
              </p>
            </Panel>
          )
        ) : (
          <>
            {modelDiffers && (
              <div
                role="note"
                className="rounded-lg border border-gold bg-gold-soft p-4 text-sm text-gold-foreground"
              >
                The model or framework version differs between evaluations (
                {originalEvaluation.model} / {originalEvaluation.frameworkVersion} versus{" "}
                {revisedEvaluation.model} / {revisedEvaluation.frameworkVersion}). This may affect
                the comparison.
              </div>
            )}
            <Panel title="Overall before and after">
              <div className="grid gap-5 md:grid-cols-3">
                <div className="rounded-lg bg-muted p-5">
                  <p className="text-sm text-muted-foreground">Original AI lesson</p>
                  <p className="mt-2 font-display text-3xl font-semibold text-primary">
                    {comparison.overall.original} / {MAX_OVERALL_SCORE}
                  </p>
                  <p className="text-accent">{comparison.overall.originalPercentage}%</p>
                </div>
                <div className="rounded-lg bg-teal-soft p-5">
                  <p className="text-sm text-muted-foreground">Teacher-revised lesson</p>
                  <p className="mt-2 font-display text-3xl font-semibold text-primary">
                    {comparison.overall.revised} / {MAX_OVERALL_SCORE}
                  </p>
                  <p className="text-accent">{comparison.overall.revisedPercentage}%</p>
                </div>
                <div className="rounded-lg border p-5">
                  <p className="text-sm text-muted-foreground">Score change</p>
                  <p className="mt-2 font-display text-3xl font-semibold text-primary">
                    {changeLabel(comparison.overall.change)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    points, not a claim of improved learning
                  </p>
                </div>
              </div>
            </Panel>
            <Panel title="Domain comparison">
              <div className="space-y-5">
                {comparison.domains.map((domain) => (
                  <div key={domain.id}>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-primary">{domain.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {domain.original} → {domain.revised} / {MAX_DOMAIN_SCORE} ·{" "}
                        <span className="font-semibold text-accent">
                          {changeLabel(domain.change)}
                        </span>
                      </p>
                    </div>
                    <div className="grid grid-cols-[4rem_1fr_4rem] items-center gap-2 text-xs">
                      <span>Original</span>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-gold"
                          style={{ width: `${domain.originalPercentage}%` }}
                        />
                      </div>
                      <span>{domain.originalPercentage}%</span>
                      <span>Revised</span>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-accent"
                          style={{ width: `${domain.revisedPercentage}%` }}
                        />
                      </div>
                      <span>{domain.revisedPercentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title="Indicator score changes">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[38rem] text-sm">
                  <caption className="sr-only">
                    Original and revised scores for all 24 indicators
                  </caption>
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">Indicator</th>
                      <th className="py-2 pr-4 font-medium">Original</th>
                      <th className="py-2 pr-4 font-medium">Revised</th>
                      <th className="py-2 font-medium">Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.indicators.map((indicator) => (
                      <tr key={indicator.id} className="border-b last:border-0">
                        <td className="py-3 pr-4">
                          <span className="mr-2 font-semibold text-gold-foreground">
                            {indicator.id}
                          </span>
                          {indicator.name}
                        </td>
                        <td className="py-3 pr-4">{indicator.original}</td>
                        <td className="py-3 pr-4">{indicator.revised}</td>
                        <td className="py-3 font-semibold text-accent">
                          {changeLabel(indicator.change)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
            <div className="grid gap-6 lg:grid-cols-2">
              <Panel title="Improvements">
                <ul className="space-y-2 text-sm">
                  {comparison.indicators
                    .filter((item) => item.change > 0)
                    .map((item) => (
                      <li key={item.id} className="rounded-md bg-teal-soft p-3">
                        <span className="font-semibold text-primary">
                          {item.id} {item.name}
                        </span>
                        <span className="block text-muted-foreground">
                          {item.original} → {item.revised} ({changeLabel(item.change)})
                        </span>
                      </li>
                    ))}
                  {!comparison.indicators.some((item) => item.change > 0) && (
                    <li className="text-muted-foreground">
                      No indicator scores increased in this reassessment.
                    </li>
                  )}
                </ul>
              </Panel>
              <Panel title="Remaining weaknesses">
                <ul className="space-y-2 text-sm">
                  {revisedEvaluation.indicators
                    .filter((item) => item.score < 4)
                    .map((item) => (
                      <li key={item.indicatorId} className="rounded-md border p-3">
                        <span className="font-semibold text-primary">
                          {item.indicatorId} · {item.score}/4
                        </span>
                        <span className="mt-1 block text-muted-foreground">{item.weakness}</span>
                      </li>
                    ))}
                  {!revisedEvaluation.indicators.some((item) => item.score < 4) && (
                    <li className="text-muted-foreground">
                      All indicators received 4/4. Teacher verification is still required.
                    </li>
                  )}
                </ul>
              </Panel>
            </div>
            <Panel
              title="Critical-issue changes"
              aside={
                <Link
                  to="/critical-errors"
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  Full critical review
                </Link>
              }
            >
              {criticalComparison.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No potential critical issues were identified in either evaluation. This is not a
                  guarantee that either lesson is error-free.
                </p>
              ) : (
                <div className="space-y-3">
                  {criticalComparison.map((item) => {
                    const issue = item.revised ?? item.original;
                    return (
                      <article
                        key={`${item.status}-${issue.category}-${issue.issueKey}`}
                        className="rounded-lg border p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold text-primary">{issue.description}</p>
                          <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold capitalize">
                            {item.status === "new" ? "Newly appeared" : item.status}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {item.status === "resolved"
                            ? "This independently keyed concern was not returned in the revised evaluation; verify the correction manually."
                            : item.status === "new"
                              ? "This concern appeared only in the revised evaluation and needs teacher attention."
                              : "The same category and issue key remain flagged in both evaluations."}
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}
              <div className="mt-4">
                <Note>
                  Cross-evaluation issue matching uses category and stable issue key. Similar
                  wording is not treated as proof that a concern was resolved.
                </Note>
              </div>
            </Panel>
            <Panel title="Evaluation record">
              <dl className="grid gap-4 text-sm md:grid-cols-2">
                <div>
                  <dt className="font-semibold text-primary">Original</dt>
                  <dd className="mt-1 text-muted-foreground">
                    {originalEvaluation.model} · {originalEvaluation.frameworkVersion}
                    <br />
                    {new Date(originalEvaluation.evaluatedAt).toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-primary">Revised</dt>
                  <dd className="mt-1 text-muted-foreground">
                    {revisedEvaluation.model} · {revisedEvaluation.frameworkVersion}
                    <br />
                    {new Date(revisedEvaluation.evaluatedAt).toLocaleString()}
                  </dd>
                </div>
              </dl>
            </Panel>
          </>
        )}
        <Note>
          Comparisons describe changes in preliminary AI-assisted TRACE–R judgements. They never
          guarantee revision quality or improved student outcomes.
        </Note>
      </div>
    </>
  );
}
