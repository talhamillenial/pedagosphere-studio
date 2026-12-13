import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { PageHeader, Panel, Note } from "@/components/app/kit";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useLesson, EMPTY_CONFIG, type LessonConfig } from "@/lib/lesson-store";
import { GRADES, subjectsForGrade, bandForGrade, BAND_EXPECTATIONS, type Grade } from "@/lib/trace-r";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/studio")({
  head: () => pageHead("Instructional Design Studio", "Configure a Grades 5–10 lesson in any subject using your exact curriculum learning outcome."),
  component: Studio,
});

const selectCls = "flex h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string | undefined; children: ReactNode }) {
  return <div className="space-y-1.5"><Label htmlFor={id}>{label}</Label>{children}{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</div>;
}

function Studio() {
  const { config, setConfig } = useLesson();
  const nav = useNavigate();
  const [f, setF] = useState<LessonConfig>(EMPTY_CONFIG);
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => { if (config) setF(config); }, [config]);
  const set = <K extends keyof LessonConfig>(k: K, v: LessonConfig[K]) => setF((p) => ({ ...p, [k]: v }));
  const band = BAND_EXPECTATIONS[bandForGrade(f.grade)];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.curriculum.trim()) er["curriculum"] = "State the curriculum or board you follow.";
    if (!f.topic.trim()) er["topic"] = "Enter a topic.";
    if (f.outcome.trim().length < 15) er["outcome"] = "Paste the exact learning outcome from your curriculum document.";
    setErrors(er);
    if (Object.keys(er).length) return;
    setConfig(f);
    nav({ to: "/designer" });
  };

  return (
    <>
      <PageHeader eyebrow="Step 1" title="Instructional Design Studio" description="Tell PedagoSphere about your class and the learning outcome you must teach. Your configuration is saved in this browser." />
      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel title="Lesson configuration">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="grade" label="Grade">
              <select id="grade" className={selectCls} value={f.grade} onChange={(e) => { const g = Number(e.target.value) as Grade; setF((p) => ({ ...p, grade: g, subject: subjectsForGrade(g).includes(p.subject) ? p.subject : subjectsForGrade(g)[0]! })); }}>
                {GRADES.map((g) => <option key={g} value={g}>Grade {g}</option>)}
              </select>
            </Field>
            <Field id="subject" label="Subject" hint="Choose any discipline taught at your school.">
              <select id="subject" className={selectCls} value={f.subject} onChange={(e) => set("subject", e.target.value)}>
                {subjectsForGrade(f.grade).map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-2"><Field id="curriculum" label="Curriculum / board" hint="e.g. the national or provincial curriculum, or examination board your school follows.">
              <Input id="curriculum" value={f.curriculum} onChange={(e) => set("curriculum", e.target.value)} aria-invalid={!!errors["curriculum"]} />
            </Field>{errors["curriculum"] && <p className="mt-1 text-xs text-destructive">{errors["curriculum"]}</p>}</div>
            <div className="sm:col-span-2"><Field id="topic" label="Topic / unit">
              <Input id="topic" value={f.topic} onChange={(e) => set("topic", e.target.value)} aria-invalid={!!errors["topic"]} />
            </Field>{errors["topic"] && <p className="mt-1 text-xs text-destructive">{errors["topic"]}</p>}</div>
            <div className="sm:col-span-2"><Field id="outcome" label="Exact curriculum learning outcome" hint="Copy it word-for-word, including any code your document uses. PedagoSphere never invents outcome codes.">
              <Textarea id="outcome" rows={4} value={f.outcome} onChange={(e) => set("outcome", e.target.value)} aria-invalid={!!errors["outcome"]} />
            </Field>{errors["outcome"] && <p className="mt-1 text-xs text-destructive">{errors["outcome"]}</p>}</div>
            <Field id="duration" label="Period length (minutes)"><Input id="duration" type="number" min={20} max={120} value={f.duration} onChange={(e) => set("duration", Number(e.target.value))} /></Field>
            <Field id="classSize" label="Class size"><Input id="classSize" type="number" min={1} max={120} value={f.classSize} onChange={(e) => set("classSize", Number(e.target.value))} /></Field>
            <div className="sm:col-span-2"><Field id="language" label="Language of instruction"><Input id="language" value={f.language} onChange={(e) => set("language", e.target.value)} /></Field></div>
            <div className="sm:col-span-2"><Field id="resources" label="Available resources" hint="e.g. no lab, basic glassware, projector, textbooks only."><Textarea id="resources" rows={2} value={f.resources} onChange={(e) => set("resources", e.target.value)} /></Field></div>
            <div className="sm:col-span-2"><Field id="learners" label="Learner needs (optional)"><Textarea id="learners" rows={2} value={f.learnerNotes} onChange={(e) => set("learnerNotes", e.target.value)} /></Field></div>
          </div>
          <div className="mt-6 flex justify-end"><Button type="submit">Save & continue to AI Lesson Designer</Button></div>
        </Panel>
        <div className="space-y-6">
          <Panel title="Developmental expectations">
            <p className="mb-3 text-sm font-semibold text-accent">{band.label}</p>
            <ul className="space-y-2 text-sm">{band.focus.map((x) => <li key={x} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />{x}</li>)}</ul>
            <div className="mt-4 space-y-3"><Note>Lesson design is available across disciplines, with expectations adjusted to this grade band.</Note><Note>The initial research-backed TRACE–R evaluation implementation remains focused on science lesson plans; validation for other subjects is not claimed.</Note></div>
          </Panel>
        </div>
      </form>
    </>
  );
}
