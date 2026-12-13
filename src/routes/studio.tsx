import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { PageHeader, Panel, Note } from "@/components/app/kit";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useLesson, EMPTY_CONFIG, type LessonConfig } from "@/lib/lesson-store";
import {
  GRADES,
  subjectsForGrade,
  bandForGrade,
  BAND_EXPECTATIONS,
  type Grade,
} from "@/lib/trace-r";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/studio")({
  head: () =>
    pageHead(
      "Instructional Design Studio",
      "Configure a Grades 5–10 lesson in any subject using your exact curriculum learning outcome and curriculum context.",
    ),
  component: Studio,
});

const selectCls =
  "flex h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Studio() {
  const { config, setConfig } = useLesson();
  const nav = useNavigate();
  const [form, setForm] = useState<LessonConfig>(EMPTY_CONFIG);
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => {
    if (config) setForm(config);
  }, [config]);
  const set = <K extends keyof LessonConfig>(key: K, value: LessonConfig[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  const band = BAND_EXPECTATIONS[bandForGrade(form.grade)];

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.curriculum.trim()) nextErrors["curriculum"] = "State the curriculum you follow.";
    if (!form.topic.trim()) nextErrors["topic"] = "Enter a topic.";
    if (form.outcome.trim().length < 15)
      nextErrors["outcome"] = "Paste the exact learning outcome from your curriculum document.";
    if (!Number.isInteger(form.duration) || form.duration < 20 || form.duration > 120)
      nextErrors["duration"] = "Enter a period length from 20 to 120 minutes.";
    if (!Number.isInteger(form.classSize) || form.classSize < 1 || form.classSize > 120)
      nextErrors["classSize"] = "Enter a class size from 1 to 120.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setConfig(form);
    nav({ to: "/designer" });
  };

  return (
    <>
      <PageHeader
        eyebrow="Step 1"
        title="Instructional Design Studio"
        description="Tell PedagoSphere about your class and the learning outcome you must teach. Configuration and workflow versions are saved locally in this browser, not on a server."
      />
      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel title="Lesson configuration">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="grade" label="Grade">
              <select
                id="grade"
                className={selectCls}
                value={form.grade}
                onChange={(event) => {
                  const grade = Number(event.target.value) as Grade;
                  setForm((current) => ({
                    ...current,
                    grade,
                    subject: subjectsForGrade(grade).includes(current.subject)
                      ? current.subject
                      : subjectsForGrade(grade)[0]!,
                  }));
                }}
              >
                {GRADES.map((grade) => (
                  <option key={grade} value={grade}>
                    Grade {grade}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="subject" label="Subject" hint="Choose a discipline taught at your school.">
              <select
                id="subject"
                className={selectCls}
                value={form.subject}
                onChange={(event) => set("subject", event.target.value)}
              >
                {subjectsForGrade(form.grade).map((subject) => (
                  <option key={subject}>{subject}</option>
                ))}
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field
                id="curriculum"
                label="Curriculum"
                hint="Name the national, provincial or other curriculum your school follows."
              >
                <Input
                  id="curriculum"
                  value={form.curriculum}
                  onChange={(event) => set("curriculum", event.target.value)}
                  aria-invalid={!!errors["curriculum"]}
                />
              </Field>
              {errors["curriculum"] && (
                <p className="mt-1 text-xs text-destructive">{errors["curriculum"]}</p>
              )}
            </div>
            <Field id="curriculumBoard" label="Curriculum / examination board (optional)">
              <Input
                id="curriculumBoard"
                value={form.curriculumBoard}
                onChange={(event) => set("curriculumBoard", event.target.value)}
              />
            </Field>
            <Field id="province" label="Province / region (optional)">
              <Input
                id="province"
                value={form.province}
                onChange={(event) => set("province", event.target.value)}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field
                id="curriculumVersion"
                label="Curriculum version / year (optional)"
                hint="Record the document version where relevant; boards and provinces may differ."
              >
                <Input
                  id="curriculumVersion"
                  value={form.curriculumVersion}
                  onChange={(event) => set("curriculumVersion", event.target.value)}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field id="topic" label="Topic / unit">
                <Input
                  id="topic"
                  value={form.topic}
                  onChange={(event) => set("topic", event.target.value)}
                  aria-invalid={!!errors["topic"]}
                />
              </Field>
              {errors["topic"] && (
                <p className="mt-1 text-xs text-destructive">{errors["topic"]}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <Field
                id="outcome"
                label="Exact curriculum learning outcome"
                hint="Copy it word-for-word, including any code your document uses. This is the primary alignment reference; PedagoSphere never invents outcome codes."
              >
                <Textarea
                  id="outcome"
                  rows={4}
                  value={form.outcome}
                  onChange={(event) => set("outcome", event.target.value)}
                  aria-invalid={!!errors["outcome"]}
                />
              </Field>
              {errors["outcome"] && (
                <p className="mt-1 text-xs text-destructive">{errors["outcome"]}</p>
              )}
            </div>
            <Field id="duration" label="Period length (minutes)">
              <Input
                id="duration"
                type="number"
                min={20}
                max={120}
                value={form.duration}
                onChange={(event) => set("duration", Number(event.target.value))}
                aria-invalid={!!errors["duration"]}
              />
              {errors["duration"] && (
                <p className="text-xs text-destructive">{errors["duration"]}</p>
              )}
            </Field>
            <Field id="classSize" label="Class size">
              <Input
                id="classSize"
                type="number"
                min={1}
                max={120}
                value={form.classSize}
                onChange={(event) => set("classSize", Number(event.target.value))}
                aria-invalid={!!errors["classSize"]}
              />
              {errors["classSize"] && (
                <p className="text-xs text-destructive">{errors["classSize"]}</p>
              )}
            </Field>
            <div className="sm:col-span-2">
              <Field id="language" label="Language of instruction">
                <Input
                  id="language"
                  value={form.language}
                  onChange={(event) => set("language", event.target.value)}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field
                id="resources"
                label="Available resources"
                hint="e.g. no lab, basic glassware, projector, textbooks only."
              >
                <Textarea
                  id="resources"
                  rows={2}
                  value={form.resources}
                  onChange={(event) => set("resources", event.target.value)}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field
                id="learners"
                label="Learner needs (optional)"
                hint="Describe learning needs without entering names or other identifying student information."
              >
                <Textarea
                  id="learners"
                  rows={2}
                  value={form.learnerNotes}
                  onChange={(event) => set("learnerNotes", event.target.value)}
                />
              </Field>
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <Button type="submit">Save & continue to AI Lesson Designer</Button>
          </div>
        </Panel>
        <div className="space-y-6">
          <Panel title="Developmental expectations">
            <p className="mb-3 text-sm font-semibold text-accent">{band.label}</p>
            <ul className="space-y-2 text-sm">
              {band.focus.map((focus) => (
                <li key={focus} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  {focus}
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-3">
              <Note>
                Lesson design is available across disciplines, with expectations adjusted to this
                grade band.
              </Note>
              <Note>
                The initial research-backed TRACE–R evaluation implementation remains focused on
                science lesson plans; validation for other subjects is not claimed.
              </Note>
            </div>
          </Panel>
        </div>
      </form>
    </>
  );
}
