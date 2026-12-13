import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { Panel, NotConnectedTag } from "@/components/app/kit";
import { useLesson } from "@/lib/lesson-store";
import { DOMAINS } from "@/lib/trace-r";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => pageHead("Dashboard", "Lesson design for Grades 5–10 teachers across all subjects, with an initial science-focused TRACE–R evaluation implementation."),
  component: Dashboard,
});

const STEPS = [
  { to: "/studio", title: "Configure the lesson", body: "Grade, subject and your exact curriculum learning outcome.", live: true },
  { to: "/designer", title: "Generate with GenAI", body: "An AI model drafts a lesson plan from your configuration.", live: false },
  { to: "/evaluation", title: "Evaluate with TRACE–R", body: "Six domains, four observable indicators each.", live: false },
  { to: "/critical-errors", title: "Review critical errors", body: "A separate checkpoint for serious issues before revision.", live: false },
  { to: "/review", title: "Review & revise", body: "You edit the draft using the evaluation feedback.", live: false },
  { to: "/reports", title: "Reassess & compare", body: "The revised version is re-evaluated and compared.", live: false },
] as const;

function Dashboard() {
  const { config } = useLesson();
  return (
    <div className="space-y-8">
      <section className="bg-hero rounded-2xl p-8 text-primary-foreground shadow-card md:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Powered by TRACE–R · an Evaluation Framework</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold md:text-5xl">PedagoSphere</h1>
        <p className="mt-3 max-w-2xl text-lg text-primary-foreground/85">An Intelligent Platform for Instructional Design and Evaluation for Grades 5–10 teachers in Pakistan.</p>
        <p className="mt-2 max-w-2xl font-semibold text-primary-foreground">Designed for Teachers Across All Subjects and Disciplines.</p>
        <Link to="/studio" className="mt-7 inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-gold-foreground hover:bg-gold/90">
          {config ? "Continue your lesson" : "Start a new lesson"} <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Workflow">
          <ol className="space-y-3">
            {STEPS.map((s, i) => {
              const done = i === 0 && !!config;
              return (
                <li key={s.to}>
                  <Link to={s.to} className="flex items-start gap-4 rounded-lg border p-4 transition-colors hover:border-accent hover:bg-teal-soft">
                    {done ? <CheckCircle2 className="mt-0.5 h-5 w-5 text-accent" /> : <Circle className="mt-0.5 h-5 w-5 text-muted-foreground" />}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2"><span className="font-semibold text-primary">{i + 1}. {s.title}</span>{!s.live && <NotConnectedTag />}</div>
                      <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </Panel>
        <div className="space-y-6">
          <Panel title="Current lesson">
            {config ? (
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Grade</dt><dd className="font-medium">{config.grade}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Subject</dt><dd className="font-medium">{config.subject}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Topic</dt><dd className="text-right font-medium">{config.topic}</dd></div>
                <div className="pt-2"><dt className="text-muted-foreground">Learning outcome</dt><dd className="mt-1 italic">“{config.outcome}”</dd></div>
              </dl>
            ) : <p className="text-sm text-muted-foreground">No lesson configured yet.</p>}
          </Panel>
          <Panel title="TRACE–R domains">
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {DOMAINS.map((d) => <li key={d.id} className="rounded-md bg-muted px-3 py-2"><span className="font-semibold text-accent">{d.short}</span> {d.name}</li>)}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">The initial research-backed evaluation implementation is focused on science lesson plans. No validation for every subject is claimed.</p>
            <Link to="/research" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline">Research & Methodology <ArrowRight className="h-4 w-4" /></Link>
          </Panel>
        </div>
      </div>
    </div>
  );
}
