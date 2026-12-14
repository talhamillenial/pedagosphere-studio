import { useState, type ReactNode } from "react";
import { CheckCircle2, Save } from "lucide-react";
import {
  lessonPlanSchema,
  timingMatchesDuration,
  type LessonPlan,
} from "@/lib/lesson-generation.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Note, Panel } from "./kit";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function ListField({
  id,
  label,
  items,
  onChange,
  rows = 3,
}: {
  id: string;
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  rows?: number;
}) {
  return (
    <Field id={id} label={label}>
      <Textarea
        id={id}
        rows={rows}
        value={items.join("\n")}
        onChange={(event) => onChange(event.target.value.split("\n"))}
      />
      <p className="text-xs text-muted-foreground">One item per line.</p>
    </Field>
  );
}

export function LessonPlanEditor({
  initialPlan,
  initialRationale,
  duration,
  onSave,
}: {
  initialPlan: LessonPlan;
  initialRationale: string;
  duration: number;
  onSave: (plan: LessonPlan, rationale: string) => void;
}) {
  const [draft, setDraft] = useState<LessonPlan>(() => structuredClone(initialPlan));
  const [rationale, setRationale] = useState(initialRationale);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(Boolean(initialRationale));

  const change = (update: (next: LessonPlan) => void) => {
    setDraft((current) => {
      const next = structuredClone(current);
      update(next);
      return next;
    });
    setSaved(false);
    setError("");
  };

  const save = () => {
    const result = lessonPlanSchema.safeParse(draft);
    if (!result.success) {
      setError(
        "Complete every required lesson field and keep at least two objectives and two formative assessments before saving.",
      );
      return;
    }
    if (!timingMatchesDuration(result.data, duration)) {
      setError(
        `The timing entries must total exactly ${duration} minutes before the revision can be saved.`,
      );
      return;
    }
    onSave(result.data, rationale.trim());
    setSaved(true);
    setError("");
  };

  return (
    <div className="space-y-5">
      <Panel
        title="Edit the teacher-revised lesson"
        aside={
          <Button onClick={save}>
            <Save className="h-4 w-4" aria-hidden />
            Save revised version
          </Button>
        }
      >
        <div className="space-y-5">
          <Note>
            Saving creates or updates only the separate revised version. The original AI-generated lesson
            and original evaluation remain unchanged.
          </Note>
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-destructive p-3 text-sm text-destructive"
            >
              {error}
            </div>
          )}
          {saved && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg bg-teal-soft p-3 text-sm text-primary"
            >
              <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden />
              Revised lesson saved in this browser. Any previous reassessment must be run again.
            </div>
          )}
          <Field id="edit-title" label="Lesson title">
            <Input
              id="edit-title"
              value={draft.title}
              onChange={(event) =>
                change((next) => {
                  next.title = event.target.value;
                })
              }
            />
          </Field>
          <Field id="edit-overview" label="Overview">
            <Textarea
              id="edit-overview"
              rows={3}
              value={draft.overview}
              onChange={(event) =>
                change((next) => {
                  next.overview = event.target.value;
                })
              }
            />
          </Field>
          <div className="grid gap-5 md:grid-cols-2">
            <ListField
              id="edit-objectives"
              label="Learning objectives"
              items={draft.learningObjectives}
              onChange={(items) =>
                change((next) => {
                  next.learningObjectives = items;
                })
              }
            />
            <ListField
              id="edit-prior"
              label="Prior knowledge"
              items={draft.priorKnowledge}
              onChange={(items) =>
                change((next) => {
                  next.priorKnowledge = items;
                })
              }
            />
          </div>
        </div>
      </Panel>

      <Panel title="Introduction">
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="edit-intro-minutes" label="Minutes">
            <Input
              id="edit-intro-minutes"
              type="number"
              min={1}
              max={120}
              value={draft.introduction.minutes}
              onChange={(event) =>
                change((next) => {
                  next.introduction.minutes = Number(event.target.value);
                })
              }
            />
          </Field>
          <div />
          <ListField
            id="edit-intro-teacher"
            label="Teacher actions"
            items={draft.introduction.teacherActions}
            onChange={(items) =>
              change((next) => {
                next.introduction.teacherActions = items;
              })
            }
          />
          <ListField
            id="edit-intro-students"
            label="Student actions"
            items={draft.introduction.studentActions}
            onChange={(items) =>
              change((next) => {
                next.introduction.studentActions = items;
              })
            }
          />
        </div>
      </Panel>

      <Panel title="Teacher explanation">
        <div className="space-y-5">
          <Field id="edit-explanation-minutes" label="Minutes">
            <Input
              id="edit-explanation-minutes"
              type="number"
              min={1}
              max={120}
              value={draft.teacherExplanation.minutes}
              onChange={(event) =>
                change((next) => {
                  next.teacherExplanation.minutes = Number(event.target.value);
                })
              }
            />
          </Field>
          <div className="grid gap-5 md:grid-cols-3">
            <ListField
              id="edit-key-ideas"
              label="Key ideas"
              items={draft.teacherExplanation.keyIdeas}
              onChange={(items) =>
                change((next) => {
                  next.teacherExplanation.keyIdeas = items;
                })
              }
            />
            <ListField
              id="edit-examples"
              label="Examples"
              items={draft.teacherExplanation.examples}
              onChange={(items) =>
                change((next) => {
                  next.teacherExplanation.examples = items;
                })
              }
            />
            <ListField
              id="edit-checks"
              label="Checks for understanding"
              items={draft.teacherExplanation.checksForUnderstanding}
              onChange={(items) =>
                change((next) => {
                  next.teacherExplanation.checksForUnderstanding = items;
                })
              }
            />
          </div>
        </div>
      </Panel>

      <Panel title="Student activities">
        <div className="space-y-6">
          {draft.studentActivities.map((activity, index) => (
            <fieldset key={index} className="space-y-4 rounded-lg border p-4">
              <legend className="px-2 text-sm font-semibold text-primary">
                Activity {index + 1}
              </legend>
              <div className="grid gap-4 md:grid-cols-3">
                <Field id={`activity-name-${index}`} label="Name">
                  <Input
                    id={`activity-name-${index}`}
                    value={activity.name}
                    onChange={(event) =>
                      change((next) => {
                        const item = next.studentActivities[index];
                        if (!item) return;
                        item.name = event.target.value;
                      })
                    }
                  />
                </Field>
                <Field id={`activity-minutes-${index}`} label="Minutes">
                  <Input
                    id={`activity-minutes-${index}`}
                    type="number"
                    min={1}
                    max={120}
                    value={activity.minutes}
                    onChange={(event) =>
                      change((next) => {
                        const item = next.studentActivities[index];
                        if (!item) return;
                        item.minutes = Number(event.target.value);
                      })
                    }
                  />
                </Field>
                <Field id={`activity-grouping-${index}`} label="Grouping">
                  <Input
                    id={`activity-grouping-${index}`}
                    value={activity.grouping}
                    onChange={(event) =>
                      change((next) => {
                        const item = next.studentActivities[index];
                        if (!item) return;
                        item.grouping = event.target.value;
                      })
                    }
                  />
                </Field>
              </div>
              <ListField
                id={`activity-instructions-${index}`}
                label="Instructions"
                items={activity.instructions}
                onChange={(items) =>
                  change((next) => {
                    const item = next.studentActivities[index];
                    if (!item) return;
                    item.instructions = items;
                  })
                }
              />
              <Field id={`activity-evidence-${index}`} label="Evidence of learning">
                <Textarea
                  id={`activity-evidence-${index}`}
                  rows={2}
                  value={activity.evidenceOfLearning}
                  onChange={(event) =>
                    change((next) => {
                      const item = next.studentActivities[index];
                      if (!item) return;
                      item.evidenceOfLearning = event.target.value;
                    })
                  }
                />
              </Field>
            </fieldset>
          ))}
        </div>
      </Panel>

      <Panel title="Assessment and feedback">
        <div className="space-y-5">
          {draft.formativeAssessment.map((item, index) => (
            <fieldset key={index} className="grid gap-4 rounded-lg border p-4 md:grid-cols-2">
              <legend className="px-2 text-sm font-semibold text-primary">
                Formative check {index + 1}
              </legend>
              <Field id={`assessment-moment-${index}`} label="Moment">
                <Input
                  id={`assessment-moment-${index}`}
                  value={item.moment}
                  onChange={(event) =>
                    change((next) => {
                      const item = next.formativeAssessment[index];
                      if (!item) return;
                      item.moment = event.target.value;
                    })
                  }
                />
              </Field>
              <Field id={`assessment-task-${index}`} label="Question or task">
                <Input
                  id={`assessment-task-${index}`}
                  value={item.questionOrTask}
                  onChange={(event) =>
                    change((next) => {
                      const item = next.formativeAssessment[index];
                      if (!item) return;
                      item.questionOrTask = event.target.value;
                    })
                  }
                />
              </Field>
              <Field id={`assessment-look-${index}`} label="Look for">
                <Textarea
                  id={`assessment-look-${index}`}
                  rows={2}
                  value={item.lookFor}
                  onChange={(event) =>
                    change((next) => {
                      const item = next.formativeAssessment[index];
                      if (!item) return;
                      item.lookFor = event.target.value;
                    })
                  }
                />
              </Field>
              <Field id={`assessment-feedback-${index}`} label="Feedback move">
                <Textarea
                  id={`assessment-feedback-${index}`}
                  rows={2}
                  value={item.feedbackMove}
                  onChange={(event) =>
                    change((next) => {
                      const item = next.formativeAssessment[index];
                      if (!item) return;
                      item.feedbackMove = event.target.value;
                    })
                  }
                />
              </Field>
            </fieldset>
          ))}
        </div>
      </Panel>

      <Panel title="Differentiation and resources">
        <div className="grid gap-5 md:grid-cols-2">
          <ListField
            id="edit-readiness"
            label="Readiness support"
            items={draft.differentiation.readinessSupport}
            onChange={(items) =>
              change((next) => {
                next.differentiation.readinessSupport = items;
              })
            }
          />
          <ListField
            id="edit-extension"
            label="Extension"
            items={draft.differentiation.extension}
            onChange={(items) =>
              change((next) => {
                next.differentiation.extension = items;
              })
            }
          />
          <ListField
            id="edit-language-support"
            label="Language support"
            items={draft.differentiation.languageSupport}
            onChange={(items) =>
              change((next) => {
                next.differentiation.languageSupport = items;
              })
            }
          />
          <ListField
            id="edit-resources"
            label="Resources"
            items={draft.resources}
            onChange={(items) =>
              change((next) => {
                next.resources = items;
              })
            }
          />
        </div>
      </Panel>

      <Panel title={`Timing · must total ${duration} minutes`}>
        <div className="space-y-3">
          {draft.timing.map((item, index) => (
            <div key={index} className="grid grid-cols-[1fr_7rem] items-end gap-3">
              <Field id={`timing-phase-${index}`} label={`Phase ${index + 1}`}>
                <Input
                  id={`timing-phase-${index}`}
                  value={item.phase}
                  onChange={(event) =>
                    change((next) => {
                      const item = next.timing[index];
                      if (!item) return;
                      item.phase = event.target.value;
                    })
                  }
                />
              </Field>
              <Field id={`timing-minutes-${index}`} label="Minutes">
                <Input
                  id={`timing-minutes-${index}`}
                  type="number"
                  min={1}
                  max={120}
                  value={item.minutes}
                  onChange={(event) =>
                    change((next) => {
                      const item = next.timing[index];
                      if (!item) return;
                      item.minutes = Number(event.target.value);
                    })
                  }
                />
              </Field>
            </div>
          ))}
          <p className="text-sm text-muted-foreground">
            Current total:{" "}
            <span className="font-semibold text-primary">
              {draft.timing.reduce((total, item) => total + item.minutes, 0)} minutes
            </span>
          </p>
        </div>
      </Panel>

      <Panel title="Exit ticket and revision rationale">
        <div className="space-y-5">
          <Field id="edit-exit-task" label="Exit ticket task">
            <Textarea
              id="edit-exit-task"
              rows={2}
              value={draft.exitTicket.task}
              onChange={(event) =>
                change((next) => {
                  next.exitTicket.task = event.target.value;
                })
              }
            />
          </Field>
          <Field id="edit-exit-evidence" label="Expected evidence">
            <Textarea
              id="edit-exit-evidence"
              rows={2}
              value={draft.exitTicket.expectedEvidence}
              onChange={(event) =>
                change((next) => {
                  next.exitTicket.expectedEvidence = event.target.value;
                })
              }
            />
          </Field>
          <ListField
            id="edit-success"
            label="Success criteria"
            items={draft.exitTicket.successCriteria}
            onChange={(items) =>
              change((next) => {
                next.exitTicket.successCriteria = items;
              })
            }
          />
          <Field id="rationale" label="Revision rationale (optional)">
            <Textarea
              id="rationale"
              rows={3}
              value={rationale}
              onChange={(event) => {
                setRationale(event.target.value);
                setSaved(false);
              }}
              placeholder="Explain what you changed and why…"
            />
          </Field>
          <div className="flex justify-end">
            <Button onClick={save}>
              <Save className="h-4 w-4" aria-hidden />
              Save revised version
            </Button>
          </div>
        </div>
      </Panel>
    </div>
  );
}
