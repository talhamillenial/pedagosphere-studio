import { ShieldAlert, ShieldCheck } from "lucide-react";
import type { CriticalIssue } from "@/lib/evaluation";
import { Note } from "./kit";

const severityClass: Record<CriticalIssue["severity"], string> = {
  Critical: "bg-destructive text-destructive-foreground",
  High: "bg-gold text-gold-foreground",
  Moderate: "bg-muted text-foreground",
};

export function CriticalIssues({
  issues,
  title = "Potential critical issues",
}: {
  issues: CriticalIssue[];
  title?: string;
}) {
  return (
    <section className="space-y-4" aria-label={title}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-primary">{title}</h2>
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">
          {issues.length} flagged
        </span>
      </div>
      {issues.length === 0 ? (
        <div role="status" className="flex gap-3 rounded-xl border bg-teal-soft p-5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className="font-semibold text-primary">
              No potential critical issues were identified
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              This AI-assisted check does not guarantee that the lesson is error-free. Teacher
              review remains essential.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {issues.map((issue) => (
            <article
              key={`${issue.category}-${issue.issueKey}`}
              className="rounded-xl border bg-card p-5 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex gap-3">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden />
                  <div>
                    <h3 className="font-semibold text-primary">{issue.description}</h3>
                    <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                      {issue.category.replaceAll("_", " ")} · {issue.issueKey}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${severityClass[issue.severity]}`}
                >
                  {issue.severity}
                </span>
              </div>
              <div className="mt-4 grid gap-4 text-sm leading-relaxed md:grid-cols-2">
                <div className="md:col-span-2">
                  <p className="font-semibold text-primary">Exact lesson evidence</p>
                  {issue.evidenceMissing ? (
                    <p className="mt-1 italic text-muted-foreground">
                      Missing evidence: the concern arises from an omission in the lesson.
                    </p>
                  ) : (
                    <blockquote className="mt-1 border-l-2 border-gold pl-3 text-muted-foreground">
                      “{issue.evidence}”
                    </blockquote>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-primary">Why this is a concern</p>
                  <p className="mt-1 text-muted-foreground">{issue.explanation}</p>
                </div>
                <div className="rounded-lg bg-teal-soft p-3">
                  <p className="font-semibold text-primary">Recommended corrective action</p>
                  <p className="mt-1 text-muted-foreground">{issue.correctiveAction}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <Note>
        Critical flags are independent of numerical scores. A high overall score never cancels out a
        serious concern.
      </Note>
    </section>
  );
}
