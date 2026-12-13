import { describe, expect, it } from "vitest";
import {
  lessonConfigSchema,
  lessonPlanSchema,
  type LessonPlan,
} from "@/lib/lesson-generation.functions";
import { buildEvaluationPrompt } from "@/lib/lesson-evaluation.functions";
import {
  compareCriticalIssues,
  compareEvaluations,
  domainPercentage,
  domainScore,
  hasExactIndicatorCoverage,
  isEvidenceGrounded,
  lessonEvidenceSources,
  overallPercentage,
  overallScore,
  TRACE_R_FRAMEWORK_VERSION,
  type CriticalIssue,
  type TraceEvaluation,
} from "@/lib/evaluation";
import { ALL_INDICATORS, DOMAINS, RATING_SCALE } from "@/lib/trace-r";

const config = lessonConfigSchema.parse({
  grade: 7,
  subject: "General Science",
  curriculum: "National curriculum",
  curriculumBoard: "Federal board",
  province: "Islamabad",
  curriculumVersion: "2022",
  topic: "Photosynthesis",
  outcome: "Explain how green plants use light energy to make food.",
  duration: 40,
  classSize: 35,
  language: "English with Urdu support",
  resources: "Board and leaves",
  learnerNotes: "Mixed readiness",
});

const plan: LessonPlan = lessonPlanSchema.parse({
  title: "How green plants make food",
  overview: "A practical introduction to photosynthesis.",
  learningObjectives: [
    "Identify the inputs of photosynthesis.",
    "Explain the role of light energy.",
  ],
  priorKnowledge: ["Recall that plants need water and light."],
  introduction: {
    minutes: 5,
    teacherActions: ["Display two leaves."],
    studentActions: ["Share prior ideas."],
  },
  teacherExplanation: {
    minutes: 10,
    keyIdeas: ["Light energy supports food production."],
    examples: ["A plant near a window."],
    checksForUnderstanding: ["Name the energy source."],
  },
  studentActivities: [
    {
      name: "Leaf discussion",
      minutes: 15,
      grouping: "Pairs",
      instructions: ["Observe a leaf and record evidence."],
      evidenceOfLearning: "Each pair explains the role of light.",
    },
  ],
  resources: ["Textbook", "Leaves"],
  formativeAssessment: [
    {
      moment: "After explanation",
      questionOrTask: "What energy do plants use?",
      lookFor: "Light energy",
      feedbackMove: "Clarify the energy source.",
    },
    {
      moment: "During pair work",
      questionOrTask: "Explain the role of leaves.",
      lookFor: "Main site of food production",
      feedbackMove: "Prompt use of evidence.",
    },
  ],
  differentiation: {
    readinessSupport: ["Provide a labelled diagram."],
    extension: ["Compare plants in light and darkness."],
    languageSupport: ["Pre-teach energy and food."],
  },
  timing: [
    { phase: "Introduction", minutes: 5 },
    { phase: "Explanation", minutes: 10 },
    { phase: "Activity", minutes: 15 },
    { phase: "Exit ticket", minutes: 10 },
  ],
  exitTicket: {
    task: "Explain how a green plant makes food.",
    expectedEvidence: "The response links light energy to food production.",
    successCriteria: ["Names light energy", "Explains food production"],
  },
});

function evaluation(score: number, criticalIssues: CriticalIssue[] = []): TraceEvaluation {
  return {
    indicators: ALL_INDICATORS.map((indicator) => ({
      indicatorId: indicator.id,
      score,
      evidence: plan.title,
      evidenceMissing: false,
      explanation: `Explanation ${indicator.id}`,
      weakness: `Weakness ${indicator.id}`,
      recommendation: `Recommendation ${indicator.id}`,
    })),
    criticalIssues,
    model: "gemini-3.8-flash",
    frameworkVersion: TRACE_R_FRAMEWORK_VERSION,
    evaluatedAt: "2026-12-13T14:00:00.000Z",
  };
}

function issue(issueKey: string): CriticalIssue {
  return {
    issueKey,
    category: "scientific_accuracy",
    description: `Concern ${issueKey}`,
    evidence: plan.overview,
    evidenceMissing: false,
    severity: "High",
    explanation: "Explanation",
    correctiveAction: "Correct the lesson.",
  };
}

describe("TRACE–R rubric and scoring", () => {
  it("contains the exact 24 required indicators in six groups of four", () => {
    expect(DOMAINS.every((domain) => domain.indicators.length === 4)).toBe(true);
    expect(ALL_INDICATORS.map((indicator) => indicator.name)).toEqual([
      "Learning outcome alignment",
      "Content coverage",
      "Activity alignment",
      "Assessment alignment",
      "Factual accuracy",
      "Conceptual clarity",
      "Scientific terminology",
      "Reliability of referenced resources",
      "Instructional sequencing",
      "Appropriateness of teaching strategies",
      "Active student participation",
      "Scaffolding and progression",
      "Formative assessment",
      "Cognitive demand",
      "Evidence of learning",
      "Actionable feedback",
      "Consideration of prior knowledge",
      "Accessibility",
      "Differentiation",
      "Developmental appropriateness",
      "Time feasibility",
      "Resource feasibility",
      "Classroom practicality",
      "Safety and privacy considerations",
    ]);
  });

  it("uses only the required 1–4 rating labels", () => {
    expect(RATING_SCALE).toEqual([
      { value: 1, label: "Inadequate" },
      { value: 2, label: "Developing" },
      { value: 3, label: "Proficient" },
      { value: 4, label: "Strong" },
    ]);
  });

  it("calculates an all-Strong overall score as 96/96 and 100%", () => {
    const result = evaluation(4);
    expect(overallScore(result)).toBe(96);
    expect(overallPercentage(result)).toBe(100);
  });

  it("calculates each all-Proficient domain as 12/16 and 75%", () => {
    const result = evaluation(3);
    for (const domain of DOMAINS) {
      expect(domainScore(result, domain.id)).toBe(12);
      expect(domainPercentage(result, domain.id)).toBe(75);
    }
  });

  it("compares overall, domain and individual indicator score changes", () => {
    const comparison = compareEvaluations(evaluation(3), evaluation(4));
    expect(comparison.overall).toMatchObject({
      original: 72,
      revised: 96,
      change: 24,
      originalPercentage: 75,
      revisedPercentage: 100,
    });
    expect(comparison.domains.every((domain) => domain.change === 4)).toBe(true);
    expect(comparison.indicators).toHaveLength(24);
    expect(comparison.indicators.every((indicator) => indicator.change === 1)).toBe(true);
  });
});

describe("TRACE–R evidence and comparison safeguards", () => {
  it("accepts verbatim lesson evidence and an explicit missing-evidence result", () => {
    expect(
      isEvidenceGrounded({ evidence: "green plants make", evidenceMissing: false }, plan),
    ).toBe(true);
    expect(isEvidenceGrounded({ evidence: "", evidenceMissing: true }, plan)).toBe(true);
  });

  it("rejects invented evidence and missing evidence without an explicit flag", () => {
    expect(
      isEvidenceGrounded(
        { evidence: "A quotation absent from the lesson", evidenceMissing: false },
        plan,
      ),
    ).toBe(false);
    expect(isEvidenceGrounded({ evidence: "", evidenceMissing: false }, plan)).toBe(false);
    expect(isEvidenceGrounded({ evidence: "Unnecessary text", evidenceMissing: true }, plan)).toBe(
      false,
    );
  });

  it("requires every indicator exactly once", () => {
    const result = evaluation(3);
    expect(hasExactIndicatorCoverage(result.indicators)).toBe(true);
    expect(hasExactIndicatorCoverage(result.indicators.slice(1))).toBe(false);
    expect(
      hasExactIndicatorCoverage(
        result.indicators.map((item, index) =>
          index === 0 ? { ...item, indicatorId: "CA2" } : item,
        ),
      ),
    ).toBe(false);
  });

  it("classifies resolved, unresolved and newly appeared critical issues", () => {
    const comparison = compareCriticalIssues(
      evaluation(3, [issue("resolved-concern"), issue("remaining-concern")]),
      evaluation(4, [issue("remaining-concern"), issue("new-concern")]),
    );
    expect(comparison.map((item) => item.status).sort()).toEqual(["new", "resolved", "unresolved"]);
  });

  it("keeps a serious concern unresolved even when the revised score is 96/96", () => {
    const original = evaluation(3, [issue("serious-science-concern")]);
    const revised = evaluation(4, [issue("serious-science-concern")]);
    expect(overallScore(revised)).toBe(96);
    expect(compareCriticalIssues(original, revised)).toMatchObject([
      { status: "unresolved", revised: { severity: "High" } },
    ]);
  });

  it("passes the exact saved configuration and lesson content to Gemini", () => {
    const prompt = buildEvaluationPrompt(config, plan);
    expect(prompt).toContain(JSON.stringify(config));
    expect(prompt).toContain(JSON.stringify(plan));
  });

  it("supplies exact lesson-only evidence sources without joining separate fields", () => {
    const sources = lessonEvidenceSources(plan);
    expect(sources).toContain("Display two leaves.");
    expect(sources).toContain("Share prior ideas.");
    expect(sources).not.toContain("Display two leaves. Share prior ideas.");
    expect(sources).not.toContain(config.outcome);
    expect(buildEvaluationPrompt(config, plan)).toContain(JSON.stringify(sources));
    expect(
      sources.every((evidence) => isEvidenceGrounded({ evidence, evidenceMissing: false }, plan)),
    ).toBe(true);
  });
});
