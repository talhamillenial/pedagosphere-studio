import type { ReactNode } from "react";
import { Clock3 } from "lucide-react";
import type { LessonPlan } from "@/lib/lesson-generation.functions";

function TextList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-sm leading-relaxed">
      {items.map((item, index) => (
        <li key={`${index}-${item}`} className="flex gap-2">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function LessonSection({
  title,
  minutes,
  children,
}: {
  title: string;
  minutes?: number;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-primary">{title}</h2>
        {minutes !== undefined && (
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-1 text-xs font-semibold text-accent">
            <Clock3 className="h-3.5 w-3.5" aria-hidden />
            {minutes} min
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

export function LessonPlanView({ plan, duration }: { plan: LessonPlan; duration: number }) {
  return (
    <article className="space-y-5">
      <header className="rounded-xl border bg-card p-6 shadow-card">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          Lesson plan
        </p>
        <h2 className="text-2xl font-semibold text-primary">{plan.title}</h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">{plan.overview}</p>
      </header>
      <div className="grid gap-5 lg:grid-cols-2">
        <LessonSection title="Learning objectives">
          <TextList items={plan.learningObjectives} />
        </LessonSection>
        <LessonSection title="Prior knowledge activation">
          <TextList items={plan.priorKnowledge} />
        </LessonSection>
      </div>
      <LessonSection title="Introduction" minutes={plan.introduction.minutes}>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Teacher actions</h3>
            <TextList items={plan.introduction.teacherActions} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Student actions</h3>
            <TextList items={plan.introduction.studentActions} />
          </div>
        </div>
      </LessonSection>
      <LessonSection title="Teacher explanation" minutes={plan.teacherExplanation.minutes}>
        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Key ideas</h3>
            <TextList items={plan.teacherExplanation.keyIdeas} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Examples</h3>
            <TextList items={plan.teacherExplanation.examples} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Checks for understanding</h3>
            <TextList items={plan.teacherExplanation.checksForUnderstanding} />
          </div>
        </div>
      </LessonSection>
      <LessonSection title="Student activities">
        <div className="space-y-4">
          {plan.studentActivities.map((activity, index) => (
            <div key={`${index}-${activity.name}`} className="rounded-lg border p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-primary">{activity.name}</h3>
                <span className="text-xs font-medium text-muted-foreground">
                  {activity.minutes} min · {activity.grouping}
                </span>
              </div>
              <TextList items={activity.instructions} />
              <p className="mt-3 rounded-md bg-teal-soft p-3 text-sm">
                <span className="font-semibold text-primary">Evidence of learning: </span>
                {activity.evidenceOfLearning}
              </p>
            </div>
          ))}
        </div>
      </LessonSection>
      <div className="grid gap-5 lg:grid-cols-2">
        <LessonSection title="Resources">
          <TextList items={plan.resources} />
        </LessonSection>
        <LessonSection title={`Lesson timing · ${duration} minutes`}>
          <ol className="space-y-2">
            {plan.timing.map((item, index) => (
              <li
                key={`${index}-${item.phase}`}
                className="flex items-center justify-between gap-4 border-b pb-2 text-sm last:border-0"
              >
                <span>{item.phase}</span>
                <span className="shrink-0 font-semibold text-accent">{item.minutes} min</span>
              </li>
            ))}
          </ol>
        </LessonSection>
      </div>
      <LessonSection title="Formative assessment">
        <div className="grid gap-4 md:grid-cols-2">
          {plan.formativeAssessment.map((item, index) => (
            <div key={`${index}-${item.moment}`} className="rounded-lg border p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                {item.moment}
              </p>
              <p className="mt-2 text-sm font-semibold text-primary">{item.questionOrTask}</p>
              <p className="mt-3 text-sm">
                <span className="font-semibold">Look for: </span>
                {item.lookFor}
              </p>
              <p className="mt-2 text-sm">
                <span className="font-semibold">Feedback: </span>
                {item.feedbackMove}
              </p>
            </div>
          ))}
        </div>
      </LessonSection>
      <LessonSection title="Differentiation and language support">
        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Readiness support</h3>
            <TextList items={plan.differentiation.readinessSupport} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Extension</h3>
            <TextList items={plan.differentiation.extension} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-primary">Language support</h3>
            <TextList items={plan.differentiation.languageSupport} />
          </div>
        </div>
      </LessonSection>
      <LessonSection title="Exit ticket">
        <p className="text-base font-medium text-primary">{plan.exitTicket.task}</p>
        <p className="mt-3 text-sm">
          <span className="font-semibold">Expected evidence: </span>
          {plan.exitTicket.expectedEvidence}
        </p>
        <h3 className="mb-2 mt-4 text-sm font-semibold text-primary">Success criteria</h3>
        <TextList items={plan.exitTicket.successCriteria} />
      </LessonSection>
    </article>
  );
}
