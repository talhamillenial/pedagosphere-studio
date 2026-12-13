import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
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

interface Store extends WorkflowState {
  config: LessonConfig | null;
  hydrated: boolean;
  storageError: string;
  setConfig: (config: LessonConfig) => void;
  saveOriginal: (plan: LessonPlan, model: string) => void;
  saveOriginalEvaluation: (evaluation: TraceEvaluation) => void;
  saveRevision: (plan: LessonPlan, rationale: string) => void;
  saveRevisedEvaluation: (evaluation: TraceEvaluation) => void;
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

  useEffect(() => {
    try {
      const rawConfig = localStorage.getItem(CONFIG_KEY);
      if (rawConfig)
        setConfigState(normaliseConfig(JSON.parse(rawConfig) as Partial<LessonConfig>));
      const rawWorkflow = localStorage.getItem(WORKFLOW_KEY);
      if (rawWorkflow)
        setWorkflow({ ...EMPTY_WORKFLOW, ...(JSON.parse(rawWorkflow) as Partial<WorkflowState>) });
    } catch {
      setStorageError(
        "Saved browser data could not be read. You can continue by configuring and generating a new lesson.",
      );
    } finally {
      setHydrated(true);
    }
  }, []);

  const updateWorkflow = (update: (current: WorkflowState) => WorkflowState) => {
    setWorkflow((current) => {
      const next = update(current);
      try {
        localStorage.setItem(WORKFLOW_KEY, JSON.stringify(next));
        setStorageError("");
      } catch {
        setStorageError(
          "This change could not be saved in the browser. Check available browser storage before leaving this page.",
        );
      }
      return next;
    });
  };

  const setConfig = (next: LessonConfig) => {
    setConfigState(next);
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
      setStorageError("");
    } catch {
      setStorageError("The configuration could not be saved in this browser.");
    }
    if (JSON.stringify(config) !== JSON.stringify(next)) {
      updateWorkflow(() => EMPTY_WORKFLOW);
    }
  };

  const saveOriginal = (plan: LessonPlan, model: string) => {
    updateWorkflow(() => ({
      ...EMPTY_WORKFLOW,
      original: { plan, model, createdAt: new Date().toISOString() },
    }));
  };

  const saveOriginalEvaluation = (evaluation: TraceEvaluation) => {
    updateWorkflow((current) => ({
      ...current,
      originalEvaluation: evaluation,
      revisedEvaluation: null,
    }));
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

  const saveRevisedEvaluation = (evaluation: TraceEvaluation) => {
    updateWorkflow((current) => ({ ...current, revisedEvaluation: evaluation }));
  };

  const setDecision = (indicatorId: string, decision: RecommendationDecision) => {
    updateWorkflow((current) => ({
      ...current,
      decisions: { ...current.decisions, [indicatorId]: decision },
      revisedEvaluation: null,
    }));
  };

  const clear = () => {
    setConfigState(null);
    setWorkflow(EMPTY_WORKFLOW);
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
