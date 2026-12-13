import { Link } from "@tanstack/react-router";
import type { LessonConfig } from "@/lib/lesson-store";
export function ConfigSummary({ c }: { c: LessonConfig }) {
  return (
    <div className="rounded-lg bg-teal-soft p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-primary">Grade {c.grade} · {c.subject} · {c.topic}</p>
        <Link to="/studio" className="text-xs font-medium text-accent underline-offset-2 hover:underline">Edit configuration</Link>
      </div>
      <p className="mt-2 italic text-muted-foreground">“{c.outcome}”</p>
      <p className="mt-1 text-xs text-muted-foreground">{c.curriculum} · {c.duration} min · {c.classSize} learners</p>
    </div>
  );
}
