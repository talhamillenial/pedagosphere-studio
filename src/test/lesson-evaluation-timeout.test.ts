import { afterEach, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: () => ({ handler: (handler: unknown) => handler }),
  }),
}));

import { evaluateLessonWithTraceR } from "@/lib/lesson-evaluation.functions";
import { EMPTY_CONFIG } from "@/lib/lesson-store";
import type { LessonPlan } from "@/lib/lesson-generation.functions";

// The mocked builder calls the handler directly; input validation is tested separately.
const invoke = evaluateLessonWithTraceR as unknown as (input: {
  data: { config: typeof EMPTY_CONFIG; plan: LessonPlan };
}) => Promise<{ ok: boolean; error?: string }>;

const input = { data: { config: EMPTY_CONFIG, plan: {} as LessonPlan } };

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

it("ends a stalled Gemini response body after 120 seconds without substitute scores", async () => {
  vi.useFakeTimers();
  vi.stubEnv("GEMINI_API_KEY", "test-only-placeholder");
  const controller = new AbortController();
  const timeout = vi.spyOn(AbortSignal, "timeout").mockImplementation((milliseconds) => {
    setTimeout(() => controller.abort(), milliseconds);
    return controller.signal;
  });
  const fetchMock = vi.fn(async (_url: string, options: RequestInit) => {
    expect(options.signal).toBe(controller.signal);
    return {
      ok: true,
      text: () =>
        new Promise<string>((_resolve, reject) => {
          controller.signal.addEventListener("abort", () => reject(new Error("timeout")));
        }),
    };
  });
  vi.stubGlobal("fetch", fetchMock);
  const pending = invoke(input);
  await vi.advanceTimersByTimeAsync(120_000);
  const result = await pending;
  expect(timeout).toHaveBeenCalledWith(120_000);
  expect(result.ok).toBe(false);
  expect(result.error).toContain("within two minutes");
  expect(result).not.toHaveProperty("evaluation");
});
