import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Grade } from "./trace-r";

export interface LessonConfig {
  grade: Grade; subject: string; curriculum: string; topic: string; outcome: string;
  duration: number; classSize: number; language: string; resources: string; learnerNotes: string;
}
export const EMPTY_CONFIG: LessonConfig = {
  grade: 7, subject: "General Science", curriculum: "", topic: "", outcome: "",
  duration: 40, classSize: 35, language: "English with Urdu support", resources: "", learnerNotes: "",
};

interface Store { config: LessonConfig | null; setConfig: (c: LessonConfig) => void; clear: () => void }
const Ctx = createContext<Store | null>(null);
const KEY = "pedagosphere.config";

export function LessonProvider({ children }: { children: ReactNode }) {
  const [config, setState] = useState<LessonConfig | null>(null);
  useEffect(() => { try { const r = localStorage.getItem(KEY); if (r) setState(JSON.parse(r)); } catch { /* ignore */ } }, []);
  const setConfig = (c: LessonConfig) => { setState(c); localStorage.setItem(KEY, JSON.stringify(c)); };
  const clear = () => { setState(null); localStorage.removeItem(KEY); };
  return <Ctx.Provider value={{ config, setConfig, clear }}>{children}</Ctx.Provider>;
}
export function useLesson() { const c = useContext(Ctx); if (!c) throw new Error("useLesson outside provider"); return c; }
