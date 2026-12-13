import { z } from "zod";
import type { LessonPlan } from "./lesson-generation.functions";
import { ALL_INDICATORS, DOMAINS, MAX_DOMAIN_SCORE, MAX_OVERALL_SCORE } from "./trace-r";

export const TRACE_R_FRAMEWORK_VERSION = "TRACE-R-1.0";

const requiredText = (maximum: number) => z.string().trim().min(1).max(maximum);

export const indicatorResultSchema = z
  .object({
    indicatorId: z.string().trim().min(1).max(10),
    score: z.number().int().min(1).max(4),
    evidence: z.string().trim().max(3_000),
    evidenceMissing: z.boolean(),
    explanation: requiredText(2_000),
    weakness: requiredText(2_000),
    recommendation: requiredText(2_000),
  })
  .strict();

export const criticalIssueSchema = z
  .object({
    issueKey: z
      .string()
      .trim()
      .min(3)
      .max(100)
      .regex(/^[a-z0-9-]+$/),
    category: z.enum([
      "scientific_accuracy",
      "outcome_alignment",
      "safety",
      "age_appropriateness",
      "privacy",
      "other",
    ]),
    description: requiredText(1_000),
    evidence: z.string().trim().max(3_000),
    evidenceMissing: z.boolean(),
    severity: z.enum(["Critical", "High", "Moderate"]),
    explanation: requiredText(2_000),
    correctiveAction: requiredText(2_000),
  })
  .strict();

export const evaluationAIResponseSchema = z
  .object({
    indicators: z.array(indicatorResultSchema).length(24),
    criticalIssues: z.array(criticalIssueSchema).max(12),
  })
  .strict();

export const traceEvaluationSchema = evaluationAIResponseSchema.extend({
  model: requiredText(100),
  frameworkVersion: requiredText(100),
  evaluatedAt: z.string().datetime(),
});

export type IndicatorResult = z.infer<typeof indicatorResultSchema>;
export type CriticalIssue = z.infer<typeof criticalIssueSchema>;
export type TraceEvaluation = z.infer<typeof traceEvaluationSchema>;

export type RecommendationStatus = "accepted" | "rejected" | "manuallyAddressed";
export interface RecommendationDecision {
  status: RecommendationStatus;
  updatedAt: string;
}

export function hasExactIndicatorCoverage(indicators: IndicatorResult[]): boolean {
  const expected = ALL_INDICATORS.map((indicator) => indicator.id).sort();
  const actual = indicators.map((indicator) => indicator.indicatorId).sort();
  return expected.length === actual.length && expected.every((id, index) => id === actual[index]);
}

export function getIndicatorResult(evaluation: TraceEvaluation, indicatorId: string) {
  return evaluation.indicators.find((indicator) => indicator.indicatorId === indicatorId);
}

export function domainScore(evaluation: TraceEvaluation, domainId: string): number {
  const ids =
    DOMAINS.find((domain) => domain.id === domainId)?.indicators.map((item) => item.id) ?? [];
  return ids.reduce((total, id) => total + (getIndicatorResult(evaluation, id)?.score ?? 0), 0);
}

export function overallScore(evaluation: TraceEvaluation): number {
  return evaluation.indicators.reduce((total, indicator) => total + indicator.score, 0);
}

export function percentage(score: number, maximum: number): number {
  if (maximum <= 0) return 0;
  return Math.round((score / maximum) * 1_000) / 10;
}

export function domainPercentage(evaluation: TraceEvaluation, domainId: string): number {
  return percentage(domainScore(evaluation, domainId), MAX_DOMAIN_SCORE);
}

export function overallPercentage(evaluation: TraceEvaluation): number {
  return percentage(overallScore(evaluation), MAX_OVERALL_SCORE);
}

function normaliseEvidence(value: string): string {
  return value.replace(/\s+/g, " ").trim().toLocaleLowerCase();
}

export function lessonEvidenceSources(value: unknown): string[] {
  if (typeof value === "string" || typeof value === "number") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(lessonEvidenceSources);
  if (value && typeof value === "object")
    return Object.values(value).flatMap(lessonEvidenceSources);
  return [];
}

/** Only verbatim lesson excerpts count as evidence; missing evidence must be explicit. */
export function isEvidenceGrounded(
  item: { evidence: string; evidenceMissing: boolean },
  plan: LessonPlan,
): boolean {
  if (item.evidenceMissing) return item.evidence.length === 0;
  if (!item.evidence) return false;
  const evidence = normaliseEvidence(item.evidence);
  return lessonEvidenceSources(plan).some((segment) =>
    normaliseEvidence(segment).includes(evidence),
  );
}

export function criticalIssueIdentity(issue: CriticalIssue): string {
  return `${issue.category}:${issue.issueKey.toLocaleLowerCase()}`;
}

export function compareEvaluations(original: TraceEvaluation, revised: TraceEvaluation) {
  return {
    overall: {
      original: overallScore(original),
      revised: overallScore(revised),
      change: overallScore(revised) - overallScore(original),
      originalPercentage: overallPercentage(original),
      revisedPercentage: overallPercentage(revised),
    },
    domains: DOMAINS.map((domain) => {
      const before = domainScore(original, domain.id);
      const after = domainScore(revised, domain.id);
      return {
        id: domain.id,
        name: domain.name,
        original: before,
        revised: after,
        change: after - before,
        originalPercentage: percentage(before, MAX_DOMAIN_SCORE),
        revisedPercentage: percentage(after, MAX_DOMAIN_SCORE),
      };
    }),
    indicators: ALL_INDICATORS.map((indicator) => {
      const before = getIndicatorResult(original, indicator.id)?.score ?? 0;
      const after = getIndicatorResult(revised, indicator.id)?.score ?? 0;
      return { ...indicator, original: before, revised: after, change: after - before };
    }),
  };
}

export type CriticalComparison =
  | { status: "resolved"; original: CriticalIssue; revised: null }
  | { status: "new"; original: null; revised: CriticalIssue }
  | { status: "unresolved"; original: CriticalIssue; revised: CriticalIssue };

/** Issues are matched across independent evaluations by their model-supplied stable key and category. */
export function compareCriticalIssues(
  original: TraceEvaluation,
  revised: TraceEvaluation,
): CriticalComparison[] {
  const originalMap = new Map(
    original.criticalIssues.map((issue) => [criticalIssueIdentity(issue), issue]),
  );
  const revisedMap = new Map(
    revised.criticalIssues.map((issue) => [criticalIssueIdentity(issue), issue]),
  );
  const keys = new Set([...originalMap.keys(), ...revisedMap.keys()]);
  return [...keys].map((key) => {
    const before = originalMap.get(key);
    const after = revisedMap.get(key);
    if (before && after) return { status: "unresolved", original: before, revised: after };
    if (before) return { status: "resolved", original: before, revised: null };
    if (after) return { status: "new", original: null, revised: after };
    throw new Error("Unreachable critical-issue comparison state");
  });
}
