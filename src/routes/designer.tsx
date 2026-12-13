import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AlertCircle, CheckCircle2, LoaderCircle, Sparkles } from "lucide-react";
import { PageHeader, Panel, EmptyState, Note } from "@/components/app/kit";
import { ConfigSummary } from "@/components/app/ConfigSummary";
import { LessonPlanView } from "@/components/app/LessonPlanView";
import { Button } from "@/components/ui/button";
import { useLesson } from "@/lib/lesson-store";
import { generateLessonPlan } from "@/lib/lesson-generation.functions";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/designer")({
  head: () =>
    pageHead(
      "AI Lesson Designer",
      "Generate a complete, structured lesson plan from your saved Instructional Design Studio configuration using Google Gemini.",
    ),
  component: Designer,
});

type GenerationStatus = "idle" | "loading" | "success" | "error";

function Designer() {
  const { config, original, hydrated, saveOriginal } = useLesson();
  const runGeneration = useServerFn(generateLessonPlan);
  const [status, setStatus] = useState<GenerationStatus>("idle");
  const [error, setError] = useState("");

  const generate = async () => {
    if (!config || status === "loading") return;
    setStatus("loading");
    setError("");
    try {
      const result = await runGeneration({ data: config });
      if (!result.ok) {
        setStatus("error");
        setError(result.error);
        return;
      }
      saveOriginal(result.plan, result.model);
      setStatus("success");
    } catch {
      setStatus("error");
      setError(
        "The lesson request could not be completed. Check your saved configuration and try again; no lesson content was substituted.",
      );
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Step 2"
        title="AI Lesson Designer"
        description="Generate a complete lesson draft from your saved configuration. Review the AI-generated content carefully before using it with learners."
      />
      {!hydrated ? (
        <p role="status" className="text-sm text-muted-foreground">
          Restoring your saved lesson…
        </p>
      ) : !config ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="Configure a lesson first"
          body="The designer needs your grade, subject and exact learning outcome."
          cta={{ to: "/studio", label: "Open Design Studio" }}
        />
      ) : (
        <div className="space-y-6">
          <ConfigSummary c={config} />
          <Panel
            title="Lesson generation"
            aside={
              <Button onClick={generate} disabled={status === "loading"}>
                {status === "loading" ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <Sparkles className="h-4 w-4" aria-hidden />
                )}
                {status === "loading"
                  ? "Generating lesson…"
                  : original
                    ? "Generate a new original"
                    : "Generate lesson"}
              </Button>
            }
          >
            <div aria-live="polite" aria-busy={status === "loading"}>
              {status === "idle" && !original && (
                <div className="rounded-lg border border-dashed px-5 py-8 text-center">
                  <Sparkles className="mx-auto mb-3 h-6 w-6 text-accent" aria-hidden />
                  <p className="font-medium text-primary">Your saved configuration is ready.</p>
                  <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
                    Select Generate lesson to send this configuration securely to Google Gemini. No
                    draft is shown until a real response has been validated.
                  </p>
                </div>
              )}
              {status === "idle" && original && (
                <div role="status" className="rounded-lg bg-teal-soft p-4 text-sm">
                  <p className="font-semibold text-primary">
                    Original lesson restored from this browser
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Generated with {original.model} ·{" "}
                    {new Date(original.createdAt).toLocaleString()}
                  </p>
                </div>
              )}
              {status === "loading" && (
                <div
                  role="status"
                  className="flex items-center gap-3 rounded-lg bg-teal-soft p-5 text-sm text-primary"
                >
                  <LoaderCircle className="h-5 w-5 shrink-0 animate-spin text-accent" aria-hidden />
                  <div>
                    <p className="font-semibold">Gemini is drafting your lesson</p>
                    <p className="mt-1 text-muted-foreground">
                      This can take a little while. The lesson will appear after its structure and
                      timing have been validated.
                    </p>
                  </div>
                </div>
              )}
              {status === "error" && (
                <div
                  role="alert"
                  className="flex gap-3 rounded-lg border border-destructive bg-card p-4 text-sm"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden />
                  <div>
                    <p className="font-semibold text-destructive">Lesson generation failed</p>
                    <p className="mt-1 text-muted-foreground">{error}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      No mock or partial lesson content has been substituted.
                    </p>
                  </div>
                </div>
              )}
              {status === "success" && original && (
                <div
                  role="status"
                  className="flex gap-3 rounded-lg bg-teal-soft p-4 text-sm text-primary"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
                  <div>
                    <p className="font-semibold">New original lesson generated and validated</p>
                    <p className="mt-1 text-muted-foreground">
                      Model: <span className="font-mono text-xs">{original.model}</span>. Previous
                      evaluations and revisions for the prior draft were cleared.
                    </p>
                  </div>
                </div>
              )}
            </div>
            {original && (
              <div className="mt-4">
                <Note>
                  Generating a new original is an explicit fresh start: it clears downstream
                  evaluations and the separate teacher revision. Editing a revision never overwrites
                  this original.
                </Note>
              </div>
            )}
          </Panel>
          {original && <LessonPlanView plan={original.plan} duration={config.duration} />}
        </div>
      )}
    </>
  );
}
