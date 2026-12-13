import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel } from "@/components/app/kit";
import { DOMAINS, BAND_EXPECTATIONS } from "@/lib/trace-r";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/research")({
  head: () => pageHead("Research & Methodology", "How the TRACE–R evaluation framework structures lesson evaluation in PedagoSphere."),
  component: Research,
});

function Research() {
  return (
    <>
      <PageHeader eyebrow="About the framework" title="Research & Methodology" description="PedagoSphere is the platform. TRACE–R is the evaluation framework that powers it." />
      <div className="space-y-6">
        <Panel title="Status of evidence">
          <p className="text-sm leading-relaxed">PedagoSphere supports lesson design for teachers across all subjects and disciplines in Grades 5–10. The initial research-backed TRACE–R evaluation implementation remains focused on science lesson plans; validation for every subject is not claimed.</p>
          <p className="mt-3 text-sm leading-relaxed">TRACE–R is presented here as a working framework. No validation studies, reliability statistics or research findings are reported on this page, and none should be inferred. Results will be added only when real studies are conducted and documented.</p>
        </Panel>
        <Panel title="Evaluation cycle">
          <ol className="grid gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
            {["Teacher configures", "GenAI generates", "TRACE–R evaluates", "Teacher revises", "GenAI reassesses", "Versions compared"].map((s, i) => <li key={s} className="rounded-lg bg-teal-soft p-3"><span className="block font-display text-xl text-accent">{i + 1}</span>{s}</li>)}
          </ol>
        </Panel>
        <Panel title="Structure: 6 domains × 4 observable indicators">
          <div className="grid gap-4 md:grid-cols-2">{DOMAINS.map((d) => <div key={d.id}><p className="font-semibold text-primary">{d.name}</p><p className="text-sm text-muted-foreground">{d.description}</p></div>)}</div>
        </Panel>
        <Panel title="Grade-band adaptation">
          <div className="grid gap-4 md:grid-cols-3">{Object.values(BAND_EXPECTATIONS).map((b) => <div key={b.label} className="rounded-lg border p-4"><p className="mb-2 font-semibold text-accent">{b.label}</p><ul className="list-disc space-y-1 pl-4 text-sm">{b.focus.map((f) => <li key={f}>{f}</li>)}</ul></div>)}</div>
        </Panel>
        <Panel title="Responsible use">
          <ul className="list-disc space-y-1 pl-5 text-sm"><li>Curriculum outcomes are always supplied by the teacher; none are generated.</li><li>AI output is a draft that requires teacher verification.</li><li>No citations are generated or displayed by the platform.</li></ul>
        </Panel>
      </div>
    </>
  );
}
