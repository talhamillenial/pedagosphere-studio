import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Grade } from "./trace-r";
import type { LessonPlan } from "./lesson-generation.functions";
import type { RecommendationDecision, TraceEvaluation } from "./evaluation";

export interface LessonConfig {
  grade: Grade;
  subject: string;
  curriculum: string;
  curriculumBoard: string;
  province: string;
  curriculumVersion: string;
  topic: string;
  outcome: string;
  duration: number;
  classSize: number;
  language: string;
  resources: string;
  learnerNotes: string;
}

export const EMPTY_CONFIG: LessonConfig = {
  grade: 7,
  subject: "General Science",
  curriculum: "",
  curriculumBoard: "",
  province: "",
  curriculumVersion: "",
  topic: "",
  outcome: "",
  duration: 40,
  classSize: 35,
  language: "English with Urdu support",
  resources: "",
  learnerNotes: "",
};

export interface StoredLesson {
  plan: LessonPlan;
  model: string;
  createdAt: string;
}

export interface RevisedLesson {
  plan: LessonPlan;
  rationale: string;
  createdAt: string;
  updatedAt: string;
}

interface WorkflowState {
  original: StoredLesson | null;
  originalEvaluation: TraceEvaluation | null;
  revised: RevisedLesson | null;
  revisedEvaluation: TraceEvaluation | null;
  decisions: Record<string, RecommendationDecision>;
}

/** The three requests that call Gemini. Only one runs at a time, whichever page started it. */
export type AiTask = "generation" | "evaluation" | "reassessment";
export interface AiFailure {
  message: string;
  /** False when trying again now cannot succeed, such as an exhausted daily quota. */
  retryable: boolean;
}
export type AiOutcome = { ok: true } | { ok: false; error: string; retryable: boolean };
const NO_AI_ERRORS: Record<AiTask, AiFailure | null> = {
  generation: null,
  evaluation: null,
  reassessment: null,
};

interface Store extends WorkflowState {
  config: LessonConfig | null;
  hydrated: boolean;
  storageError: string;
  setConfig: (config: LessonConfig) => void;
  /** The request in progress, kept above the pages so leaving a page cannot start a duplicate. */
  aiTask: AiTask | null;
  aiErrors: Record<AiTask, AiFailure | null>;
  /** Runs one Gemini request; ignored while another is in progress. */
  runAiTask: (task: AiTask, fallbackError: string, run: () => Promise<AiOutcome>) => Promise<void>;
  /**
   * Each save returns false, and stores nothing, when the configuration or lesson it was
   * requested for has changed in the meantime.
   */
  saveOriginal: (plan: LessonPlan, model: string, forConfig?: LessonConfig) => boolean;
  saveOriginalEvaluation: (evaluation: TraceEvaluation, forPlan?: LessonPlan) => boolean;
  saveRevision: (plan: LessonPlan, rationale: string) => void;
  saveRevisedEvaluation: (evaluation: TraceEvaluation, forPlan?: LessonPlan) => boolean;
  setDecision: (indicatorId: string, decision: RecommendationDecision) => void;
  clear: () => void;
}

const Ctx = createContext<Store | null>(null);
const CONFIG_KEY = "pedagosphere.config";
const WORKFLOW_KEY = "pedagosphere.workflow.v1";
const EMPTY_WORKFLOW: WorkflowState = {
  original: null,
  originalEvaluation: null,
  revised: null,
  revisedEvaluation: null,
  decisions: {},
};

function normaliseConfig(value: Partial<LessonConfig>): LessonConfig {
  return { ...EMPTY_CONFIG, ...value };
}

export function LessonProvider({ children }: { children: ReactNode }) {
  const [config, setConfigState] = useState<LessonConfig | null>(null);
  const [workflow, setWorkflow] = useState<WorkflowState>(EMPTY_WORKFLOW);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [aiTask, setAiTask] = useState<AiTask | null>(null);
  const [aiErrors, setAiErrors] = useState(NO_AI_ERRORS);
  // Refs hold the latest saved state so a slow request can be checked against it when it returns.
  const configRef = useRef<LessonConfig | null>(null);
  const workflowRef = useRef<WorkflowState>(EMPTY_WORKFLOW);
  const aiBusyRef = useRef(false);

  useEffect(() => {
    try {
      const rawConfig = localStorage.getItem(CONFIG_KEY);
      if (rawConfig) {
        configRef.current = normaliseConfig(JSON.parse(rawConfig) as Partial<LessonConfig>);
        setConfigState(configRef.current);
      }
      const rawWorkflow = localStorage.getItem(WORKFLOW_KEY);
      if (rawWorkflow) {
        workflowRef.current = {
          ...EMPTY_WORKFLOW,
          ...(JSON.parse(rawWorkflow) as Partial<WorkflowState>),
        };
        setWorkflow(workflowRef.current);
      }
    } catch {
      setStorageError(
        "Saved browser data could not be read. You can continue by configuring and generating a new lesson.",
      );
    } finally {
      setHydrated(true);
    }
  }, []);

  const updateWorkflow = (update: (current: WorkflowState) => WorkflowState) => {
    const next = update(workflowRef.current);
    workflowRef.current = next;
    setWorkflow(next);
    try {
      localStorage.setItem(WORKFLOW_KEY, JSON.stringify(next));
      setStorageError("");
    } catch {
      setStorageError(
        "This change could not be saved in the browser. Check available browser storage before leaving this page.",
      );
    }
  };

  const runAiTask: Store["runAiTask"] = async (task, fallbackError, run) => {
    if (aiBusyRef.current) return;
    aiBusyRef.current = true;
    setAiTask(task);
    setAiErrors((current) => ({ ...current, [task]: null }));
    try {
      const outcome = await run();
      if (!outcome.ok)
        setAiErrors((current) => ({
          ...current,
          [task]: { message: outcome.error, retryable: outcome.retryable },
        }));
    } catch {
      setAiErrors((current) => ({
        ...current,
        [task]: { message: fallbackError, retryable: true },
      }));
    } finally {
      aiBusyRef.current = false;
      setAiTask(null);
    }
  };

  const setConfig = (next: LessonConfig) => {
    const previous = configRef.current;
    configRef.current = next;
    setConfigState(next);
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
      setStorageError("");
    } catch {
      setStorageError("The configuration could not be saved in this browser.");
    }
    if (JSON.stringify(previous) !== JSON.stringify(next)) {
      updateWorkflow(() => EMPTY_WORKFLOW);
      setAiErrors(NO_AI_ERRORS);
    }
  };

  const saveOriginal = (plan: LessonPlan, model: string, forConfig?: LessonConfig) => {
    if (forConfig && JSON.stringify(forConfig) !== JSON.stringify(configRef.current)) return false;
    updateWorkflow(() => ({
      ...EMPTY_WORKFLOW,
      original: { plan, model, createdAt: new Date().toISOString() },
    }));
    setAiErrors(NO_AI_ERRORS);
    return true;
  };

  const saveOriginalEvaluation = (evaluation: TraceEvaluation, forPlan?: LessonPlan) => {
    if (forPlan && workflowRef.current.original?.plan !== forPlan) return false;
    updateWorkflow((current) => ({
      ...current,
      originalEvaluation: evaluation,
      revisedEvaluation: null,
    }));
    return true;
  };

  const saveRevision = (plan: LessonPlan, rationale: string) => {
    const now = new Date().toISOString();
    updateWorkflow((current) => ({
      ...current,
      revised: {
        plan,
        rationale,
        createdAt: current.revised?.createdAt ?? now,
        updatedAt: now,
      },
      revisedEvaluation: null,
    }));
  };

  const saveRevisedEvaluation = (evaluation: TraceEvaluation, forPlan?: LessonPlan) => {
    if (forPlan && workflowRef.current.revised?.plan !== forPlan) return false;
    updateWorkflow((current) => ({ ...current, revisedEvaluation: evaluation }));
    return true;
  };

  const setDecision = (indicatorId: string, decision: RecommendationDecision) => {
    updateWorkflow((current) => ({
      ...current,
      decisions: { ...current.decisions, [indicatorId]: decision },
      revisedEvaluation: null,
    }));
  };

  const clear = () => {
    configRef.current = null;
    workflowRef.current = EMPTY_WORKFLOW;
    setConfigState(null);
    setWorkflow(EMPTY_WORKFLOW);
    setAiErrors(NO_AI_ERRORS);
    try {
      localStorage.removeItem(CONFIG_KEY);
      localStorage.removeItem(WORKFLOW_KEY);
      setStorageError("");
    } catch {
      setStorageError("Saved browser data could not be cleared.");
    }
  };

  return (
    <Ctx.Provider
      value={{
        config,
        ...workflow,
        hydrated,
        storageError,
        aiTask,
        aiErrors,
        runAiTask,
        setConfig,
        saveOriginal,
        saveOriginalEvaluation,
        saveRevision,
        saveRevisedEvaluation,
        setDecision,
        clear,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useLesson() {
  const context = useContext(Ctx);
  if (!context) throw new Error("useLesson outside provider");
  return context;
}
