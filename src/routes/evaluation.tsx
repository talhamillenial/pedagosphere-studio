import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel, NotConnected, Note } from "@/components/app/kit";
import { ConfigSummary } from "@/components/app/ConfigSummary";
import { useLesson } from "@/lib/lesson-store";
import { DOMAINS, RATING_SCALE, BAND_EXPECTATIONS, bandForGrade, MAX_DOMAIN_SCORE } from "@/lib/trace-r";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/evaluation")({
  head: () => pageHead("TRACE–R Evaluation Engine", "Explore the six-domain TRACE–R structure for the initial science-focused lesson evaluation implementation."),
  component: Evaluation,
});

function Evaluation() {
  const { config } = useLesson();
  return (
    <>
      <PageHeader eyebrow="Step 3" title="TRACE–R Evaluation Engine" description="Each science lesson is rated against six domains with four observable indicators each, adapted to the grade band." />
      <div className="space-y-6">
        <NotConnected feature="Automated TRACE–R evaluation" detail="Scores appear as “—” because no lesson has been generated and no evaluation model is connected." />
        <Note>The initial research-backed implementation remains focused on science lesson plans. Selecting another subject for lesson design does not mean TRACE–R has been validated for that subject.</Note>
        {config && <><ConfigSummary c={config} /><p className="text-sm text-muted-foreground">Expectations applied: <span className="font-semibold text-accent">{BAND_EXPECTATIONS[bandForGrade(config.grade)].label}</span></p></>}
        <Panel title="Rating scale">
          <ul className="flex flex-wrap gap-2 text-sm">{RATING_SCALE.map((r) => <li key={r.value} className="rounded-md bg-muted px-3 py-1.5"><span className="font-semibold">{r.value}</span> · {r.label}</li>)}</ul>
        </Panel>
        <div className="grid gap-6 md:grid-cols-2">
          {DOMAINS.map((d) => (
            <Panel key={d.id} title={d.name} aside={<span className="rounded-md bg-teal-soft px-2.5 py-1 text-sm font-semibold text-accent">— / {MAX_DOMAIN_SCORE}</span>}>
              <p className="mb-4 text-sm text-muted-foreground">{d.description}</p>
              <ul className="divide-y">
                {d.indicators.map((ind, i) => (
                  <li key={ind} className="flex items-start justify-between gap-4 py-2.5 text-sm">
                    <span><span className="mr-2 font-semibold text-gold-foreground">{d.short}{i + 1}</span>{ind}</span>
                    <span className="text-muted-foreground" aria-label="Not yet rated">—</span>
                  </li>
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      </div>
    </>
  );
}
