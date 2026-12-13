import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { LessonProvider, useLesson, EMPTY_CONFIG } from "@/lib/lesson-store";
import type { LessonPlan } from "@/lib/lesson-generation.functions";
import { ALL_INDICATORS } from "@/lib/trace-r";
import type { TraceEvaluation } from "@/lib/evaluation";

const plan: LessonPlan = {
  title: "How green plants make food",
  overview: "A practical introduction to photosynthesis.",
  learningObjectives: [
    "Identify the inputs of photosynthesis.",
    "Explain the role of light energy.",
  ],
  priorKnowledge: ["Recall that plants need water and light."],
  introduction: {
    minutes: 5,
    teacherActions: ["Display two leaves and ask what plants need."],
    studentActions: ["Share prior ideas with a partner."],
  },
  teacherExplanation: {
    minutes: 10,
    keyIdeas: ["Light energy supports food production in green plants."],
    examples: ["A healthy plant near a window."],
    checksForUnderstanding: ["Ask learners to name the energy source."],
  },
  studentActivities: [
    {
      name: "Leaf evidence discussion",
      minutes: 15,
      grouping: "Pairs",
      instructions: ["Observe a leaf and record evidence relevant to food production."],
      evidenceOfLearning: "Each pair gives an explanation using light energy.",
    },
  ],
  resources: ["Textbook", "Leaves"],
  formativeAssessment: [
    {
      moment: "After explanation",
      questionOrTask: "What energy do plants use?",
      lookFor: "Light energy",
      feedbackMove: "Clarify that plants do not consume soil as food.",
    },
    {
      moment: "During pair work",
      questionOrTask: "Explain the role of leaves.",
      lookFor: "Leaves are the main site",
      feedbackMove: "Prompt learners to use evidence.",
    },
  ],
  differentiation: {
    readinessSupport: ["Provide a labelled diagram."],
    extension: ["Compare plants in light and darkness."],
    languageSupport: ["Pre-teach energy and food in English and Urdu."],
  },
  timing: [
    { phase: "Introduction", minutes: 5 },
    { phase: "Teacher explanation", minutes: 10 },
    { phase: "Student activity", minutes: 15 },
    { phase: "Assessment and exit ticket", minutes: 10 },
  ],
  exitTicket: {
    task: "In two sentences, explain how a green plant makes food.",
    expectedEvidence: "The response links light energy to food production.",
    successCriteria: ["Names light energy", "Explains food production"],
  },
};

const evaluation: TraceEvaluation = {
  indicators: ALL_INDICATORS.map(({ id }) => ({
    indicatorId: id,
    score: 3,
    evidence: plan.title,
    evidenceMissing: false,
    explanation: "Evidence-based judgement",
    weakness: "Teacher verification needed",
    recommendation: "Review the explanation",
  })),
  criticalIssues: [],
  model: "gemini-3.8-flash",
  frameworkVersion: "TRACE-R-1.0",
  evaluatedAt: "2026-12-13T14:00:00.000Z",
};

beforeEach(() => localStorage.clear());

describe("separate original and teacher-revised versions", () => {
  it("preserves the original lesson and evaluation when saving and reassessing a revision", async () => {
    const { result } = renderHook(() => useLesson(), { wrapper: LessonProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    act(() => result.current.setConfig({ ...EMPTY_CONFIG, topic: "Photosynthesis" }));
    act(() => result.current.saveOriginal(plan, "gemini-3.8-flash"));
    act(() => result.current.saveOriginalEvaluation(evaluation));
    act(() =>
      result.current.saveRevision(
        { ...plan, title: "Teacher-revised photosynthesis" },
        "Clarify concepts",
      ),
    );
    act(() =>
      result.current.saveRevisedEvaluation({
        ...evaluation,
        evaluatedAt: "2026-12-13T14:05:00.000Z",
      }),
    );
    expect(result.current.original?.plan.title).toBe("How green plants make food");
    expect(result.current.originalEvaluation).toEqual(evaluation);
    expect(result.current.revised?.plan.title).toBe("Teacher-revised photosynthesis");
    expect(result.current.revisedEvaluation?.evaluatedAt).toBe("2026-12-13T14:05:00.000Z");
  });

  it("restores separate lessons, original evaluation and teacher decisions from this browser", async () => {
    const first = renderHook(() => useLesson(), { wrapper: LessonProvider });
    await waitFor(() => expect(first.result.current.hydrated).toBe(true));
    act(() => first.result.current.setConfig({ ...EMPTY_CONFIG, topic: "Photosynthesis" }));
    act(() => first.result.current.saveOriginal(plan, "gemini-3.8-flash"));
    act(() => first.result.current.saveOriginalEvaluation(evaluation));
    act(() =>
      first.result.current.setDecision("CA1", {
        status: "accepted",
        updatedAt: "2026-12-13T14:01:00.000Z",
      }),
    );
    act(() =>
      first.result.current.saveRevision({ ...plan, title: "Separate revision" }, "Teacher changes"),
    );
    first.unmount();
    const second = renderHook(() => useLesson(), { wrapper: LessonProvider });
    await waitFor(() => expect(second.result.current.hydrated).toBe(true));
    expect(second.result.current.original?.plan.title).toBe("How green plants make food");
    expect(second.result.current.originalEvaluation).toEqual(evaluation);
    expect(second.result.current.revised?.plan.title).toBe("Separate revision");
    expect(second.result.current.decisions["CA1"]?.status).toBe("accepted");
  });
});
