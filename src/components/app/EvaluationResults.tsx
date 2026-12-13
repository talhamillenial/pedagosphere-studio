import { DOMAINS, MAX_DOMAIN_SCORE, MAX_OVERALL_SCORE, RATING_SCALE } from "@/lib/trace-r";
import {
  domainPercentage,
  domainScore,
  getIndicatorResult,
  overallPercentage,
  overallScore,
  type TraceEvaluation,
} from "@/lib/evaluation";
import { Panel } from "./kit";

export function ScoreSummary({ evaluation }: { evaluation: TraceEvaluation }) {
  const total = overallScore(evaluation);
  return (
    <div className="space-y-5">
      <Panel>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              AI-assisted TRACE–R assessment
            </p>
            <p className="mt-2 font-display text-4xl font-semibold text-primary">
              {total} <span className="text-xl text-muted-foreground">/ {MAX_OVERALL_SCORE}</span>
            </p>
            <p className="mt-1 text-lg font-semibold text-accent">
              {overallPercentage(evaluation)}%
            </p>
          </div>
          <div className="max-w-md text-xs leading-relaxed text-muted-foreground">
            <p>
              Model: <span className="font-mono">{evaluation.model}</span>
            </p>
            <p className="mt-1">
              Framework: {evaluation.frameworkVersion} ·{" "}
              {new Date(evaluation.evaluatedAt).toLocaleString()}
            </p>
            <p className="mt-2">
              Preliminary AI judgement, not a validated measure of educational effectiveness.
              Teacher verification is required.
            </p>
          </div>
        </div>
      </Panel>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DOMAINS.map((domain) => {
          const score = domainScore(evaluation, domain.id);
          const percent = domainPercentage(evaluation, domain.id);
          return (
            <div key={domain.id} className="rounded-xl border bg-card p-4 shadow-card">
              <p className="text-sm font-semibold text-primary">{domain.name}</p>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <span className="font-semibold text-accent">
                  {score} / {MAX_DOMAIN_SCORE}
                </span>
                <span className="text-sm text-muted-foreground">{percent}%</span>
              </div>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
                aria-label={`${domain.name}: ${percent}%`}
              >
                <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EvaluationDetails({ evaluation }: { evaluation: TraceEvaluation }) {
  return (
    <div className="space-y-5">
      {DOMAINS.map((domain) => (
        <Panel
          key={domain.id}
          title={domain.name}
          aside={
            <span className="text-sm font-semibold text-accent">
              {domainScore(evaluation, domain.id)} / {MAX_DOMAIN_SCORE}
            </span>
          }
        >
          <div className="space-y-3">
            {domain.indicators.map((indicator) => {
              const result = getIndicatorResult(evaluation, indicator.id);
              if (!result) return null;
              const rating = RATING_SCALE.find((item) => item.value === result.score)?.label;
              return (
                <details
                  key={indicator.id}
                  className="group rounded-lg border bg-card open:bg-teal-soft/40"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 focus-visible:outline-2 focus-visible:outline-ring">
                    <span className="text-sm">
                      <span className="mr-2 font-semibold text-gold-foreground">
                        {indicator.id}
                      </span>
                      <span className="font-medium text-primary">{indicator.name}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-teal-soft px-3 py-1 text-xs font-semibold text-accent">
                      {result.score} · {rating}
                    </span>
                  </summary>
                  <div className="grid gap-4 border-t p-4 text-sm leading-relaxed md:grid-cols-2">
                    <div className="md:col-span-2">
                      <p className="font-semibold text-primary">Lesson evidence</p>
                      {result.evidenceMissing ? (
                        <p className="mt-1 italic text-muted-foreground">
                          Missing evidence in the lesson. The identified gap is described below.
                        </p>
                      ) : (
                        <blockquote className="mt-1 border-l-2 border-gold pl-3 text-muted-foreground">
                          “{result.evidence}”
                        </blockquote>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-primary">Why this score</p>
                      <p className="mt-1 text-muted-foreground">{result.explanation}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-primary">Weakness or gap</p>
                      <p className="mt-1 text-muted-foreground">{result.weakness}</p>
                    </div>
                    <div className="md:col-span-2 rounded-lg bg-teal-soft p-3">
                      <p className="font-semibold text-primary">Practical recommendation</p>
                      <p className="mt-1 text-muted-foreground">{result.recommendation}</p>
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </Panel>
      ))}
    </div>
  );
}
