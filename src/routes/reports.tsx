import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel, NotConnected } from "@/components/app/kit";
import { Button } from "@/components/ui/button";
import { DOMAINS, MAX_DOMAIN_SCORE } from "@/lib/trace-r";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/reports")({
  head: () => pageHead("Reassessment & Reports", "Compare TRACE–R scores for the original AI lesson and the teacher-revised version."),
  component: Reports,
});

function Reports() {
  return (
    <>
      <PageHeader eyebrow="Step 6" title="Reassessment & Reports" description="GenAI reassesses your revised lesson with TRACE–R, and both versions are compared domain by domain." actions={<Button variant="outline" disabled>Export report</Button>} />
      <div className="space-y-6">
        <NotConnected feature="Reassessment and comparison" detail="No original or revised evaluation exists yet, so the comparison below is empty. Export is not yet available." />
        <Panel title="Version comparison">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">TRACE–R scores for original and revised lesson</caption>
              <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 pr-4 font-medium">Domain</th><th className="py-2 pr-4 font-medium">Original (AI)</th><th className="py-2 pr-4 font-medium">Revised (Teacher)</th><th className="py-2 font-medium">Change</th></tr></thead>
              <tbody>
                {DOMAINS.map((d) => <tr key={d.id} className="border-b last:border-0"><td className="py-3 pr-4 font-medium text-primary">{d.name}</td><td className="py-3 pr-4 text-muted-foreground">— / {MAX_DOMAIN_SCORE}</td><td className="py-3 pr-4 text-muted-foreground">— / {MAX_DOMAIN_SCORE}</td><td className="py-3 text-muted-foreground">—</td></tr>)}
                <tr className="bg-muted font-semibold"><td className="py-3 pl-2 pr-4">Total</td><td className="py-3 pr-4">— / {MAX_DOMAIN_SCORE * 6}</td><td className="py-3 pr-4">— / {MAX_DOMAIN_SCORE * 6}</td><td className="py-3">—</td></tr>
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  );
}
