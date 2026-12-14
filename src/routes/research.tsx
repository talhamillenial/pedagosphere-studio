import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel, Note } from "@/components/app/kit";
import { DOMAINS, BAND_EXPECTATIONS, RATING_SCALE } from "@/lib/trace-r";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/research")({
  head: () =>
    pageHead(
      "Research & Methodology",
      "The purpose, rubric, safeguards and methodological limitations of PedagoSphere and the proposed TRACE–R framework.",
    ),
  component: Research,
});

const LIMITATIONS = [
  "TRACE–R is a proposed framework and is not presented as fully validated.",
  "AI-generated scores are preliminary and require teacher verification.",
  "AI evaluation can produce inaccurate or incomplete judgements.",
  "Curriculum alignment depends on the accuracy of teacher-supplied curriculum information.",
  "Pakistani boards and provinces may follow different curricula; the platform does not assume they are identical.",
  "The system cannot guarantee detection of every scientific, pedagogical, safety or privacy issue.",
  "A prototype demonstration does not establish improved student learning outcomes.",
];

function Research() {
  return (
    <>
      <PageHeader
        eyebrow="About the framework"
        title="Research & Methodology"
        description="PedagoSphere is the platform. TRACE–R is the proposed evaluation framework that powers its evidence-oriented review cycle."
      />
      <div className="space-y-6">
        <Panel title="Research purpose">
          <p className="text-sm leading-relaxed">
            Developing a teacher-guided framework and evaluation rubric for AI-generated lesson
            plans in Pakistani school education.
          </p>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="font-semibold text-primary">Platform</dt>
              <dd className="text-muted-foreground">PedagoSphere</dd>
            </div>
            <div>
              <dt className="font-semibold text-primary">Evaluation framework</dt>
              <dd className="text-muted-foreground">TRACE–R</dd>
            </div>
            <div>
              <dt className="font-semibold text-primary">Target grades</dt>
              <dd className="text-muted-foreground">Grades 5–10</dd>
            </div>
            <div>
              <dt className="font-semibold text-primary">Initial subject pilot</dt>
              <dd className="text-muted-foreground">Science</dd>
            </div>
          </dl>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            Lesson design supports teachers across subjects and disciplines. The initial
            research-backed evaluation implementation remains science-focused; validation for other
            subjects is not claimed.
          </p>
        </Panel>
        <Panel title="Evaluation and teacher-agency cycle">
          <ol className="grid gap-3 text-sm sm:grid-cols-3 lg:grid-cols-7">
            {[
              "Configure lesson",
              "Generate with OpenAI",
              "Evaluate with TRACE–R",
              "Review critical issues",
              "Teacher revises",
              "Reassess independently",
              "Compare versions",
            ].map((step, index) => (
              <li key={step} className="rounded-lg bg-teal-soft p-3">
                <span className="block font-display text-xl text-accent">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            The original generated lesson and evaluation are preserved. Teachers decide whether to
            accept, reject or manually address each recommendation and save a separate revision.
            Reassessment uses the same rubric without assuming improvement.
          </p>
        </Panel>
        <Panel title="Six domains and 24 indicators">
          <div className="grid gap-5 md:grid-cols-2">
            {DOMAINS.map((domain) => (
              <section key={domain.id} className="rounded-lg border p-4">
                <h3 className="font-semibold text-primary">{domain.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{domain.description}</p>
                <ol className="mt-3 space-y-1 text-sm">
                  {domain.indicators.map((indicator) => (
                    <li key={indicator.id}>
                      <span className="mr-2 font-semibold text-gold-foreground">
                        {indicator.id}
                      </span>
                      {indicator.name}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </Panel>
        <Panel title="Scoring and evidence">
          <ul className="flex flex-wrap gap-2 text-sm">
            {RATING_SCALE.map((rating) => (
              <li key={rating.value} className="rounded-md bg-muted px-3 py-1.5">
                <span className="font-semibold">{rating.value}</span> · {rating.label}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Each indicator receives a score, exact lesson evidence or an explicit missing-evidence
            statement, explanation, weakness and practical recommendation. Domain scores are out of
            16 and the overall score is out of 96, with percentages calculated from those totals.
            These are AI-assisted assessments using the proposed framework, not validated measures
            of educational effectiveness.
          </p>
        </Panel>
        <Panel title="Critical-error safeguards">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Potential scientific misinformation, major outcome misalignment, unsafe activities,
            harmful or age-inappropriate content and privacy risks are flagged separately with
            evidence, severity, explanation and corrective action. Critical flags are never
            cancelled by numerical scores. Ordinary weaknesses are not relabelled as critical
            errors, and no flagged issues does not mean a lesson is guaranteed error-free.
          </p>
        </Panel>
        <Panel title="Grade-band adaptation">
          <div className="grid gap-4 md:grid-cols-3">
            {Object.values(BAND_EXPECTATIONS).map((band) => (
              <div key={band.label} className="rounded-lg border p-4">
                <p className="mb-2 font-semibold text-accent">{band.label}</p>
                <ul className="list-disc space-y-1 pl-4 text-sm">
                  {band.focus.map((focus) => (
                    <li key={focus}>{focus}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Note>
              The teacher's exact learning outcome is the primary alignment reference. Board,
              province and curriculum version can be recorded separately.
            </Note>
          </div>
        </Panel>
        <Panel title="Methodological limitations">
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
            {LIMITATIONS.map((limitation) => (
              <li key={limitation}>{limitation}</li>
            ))}
          </ul>
        </Panel>
        <Panel title="Evidence status">
          <p className="text-sm leading-relaxed">
            No research participants, expert validation, field-testing results, statistical findings
            or institutional endorsements are reported. Such claims will be added only if real
            studies are conducted and documented.
          </p>
        </Panel>
      </div>
    </>
  );
}
