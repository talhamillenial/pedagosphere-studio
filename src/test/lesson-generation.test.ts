import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildLessonPrompt,
  lessonConfigSchema,
  lessonPlanSchema,
  timingMatchesDuration,
  type LessonPlan,
} from "@/lib/lesson-generation.functions";

const config = lessonConfigSchema.parse({
  grade: 7,
  subject: "General Science",
  curriculum: "Single National Curriculum",
  curriculumBoard: "Federal board",
  province: "Islamabad",
  curriculumVersion: "2022",
  topic: "Photosynthesis",
  outcome: "Explain how green plants use light energy to make food.",
  duration: 40,
  classSize: 35,
  language: "English with Urdu support",
  resources: "Textbooks, board, leaves",
  learnerNotes: "Mixed readiness; two learners need vocabulary support",
});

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

describe("lesson generation contract", () => {
  it("passes every saved Studio configuration field to Gemini", () => {
    const prompt = buildLessonPrompt(config);
    expect(prompt).toContain(JSON.stringify(config));
  });

  it("accepts a complete structured lesson and its exact 40-minute timing", () => {
    const validated = lessonPlanSchema.parse(plan);
    expect(timingMatchesDuration(validated, 40)).toBe(true);
  });

  it("rejects timings that do not total the requested 40 minutes", () => {
    const changed = {
      ...plan,
      timing: plan.timing.map((item) =>
        item.phase === "Introduction" ? { ...item, minutes: 6 } : item,
      ),
    };
    expect(timingMatchesDuration(changed, 40)).toBe(false);
  });

  it("rejects a response without an exit ticket", () => {
    const { exitTicket: _exitTicket, ...withoutExitTicket } = plan;
    expect(lessonPlanSchema.safeParse(withoutExitTicket).success).toBe(false);
  });
});

import { requestGemini, GEMINI_MODEL } from "@/lib/lesson-generation.functions";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("Gemini request reliability", () => {
  it.each([503, 524])(
    "retries HTTP %s at most three times with 1s and 2s backoff",
    async (status) => {
      vi.useFakeTimers();
      const fetchMock = vi.fn().mockImplementation(async () => new Response("{}", { status }));
      vi.stubGlobal("fetch", fetchMock);
      const pending = requestGemini("test-only-key", {});
      await vi.advanceTimersByTimeAsync(999);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      await vi.advanceTimersByTimeAsync(2_000);
      expect((await pending).ok).toBe(false);
      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect(fetchMock.mock.calls[0]?.[0]).toContain(`/models/${GEMINI_MODEL}:generateContent`);
    },
  );
  it.each([400, 429])("never retries HTTP %s", async (status) => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await requestGemini("test-only-key", {})).toMatchObject({ ok: false, status });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("does not retry ambiguous network failures", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("network"));
    vi.stubGlobal("fetch", fetchMock);
    expect((await requestGemini("test-only-key", {})).ok).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
