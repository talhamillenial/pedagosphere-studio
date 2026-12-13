export type Grade = 5 | 6 | 7 | 8 | 9 | 10;
export const GRADES: Grade[] = [5, 6, 7, 8, 9, 10];

export const SUBJECTS = [
  "General Science",
  "Biology",
  "Chemistry",
  "Physics",
  "Mathematics",
  "English",
  "Urdu",
  "Social Studies",
  "Computer Science",
  "Islamiat",
  "Other",
] as const;

/** Lesson design is open to every discipline; subject availability is not restricted by grade. */
export function subjectsForGrade(_grade: Grade): string[] {
  return [...SUBJECTS];
}

export type Band = "upper-primary" | "middle" | "secondary";
export function bandForGrade(grade: Grade): Band {
  return grade <= 6 ? "upper-primary" : grade <= 8 ? "middle" : "secondary";
}

export const BAND_EXPECTATIONS: Record<Band, { label: string; focus: string[] }> = {
  "upper-primary": {
    label: "Grades 5–6 · Upper primary",
    focus: ["Concrete, hands-on experiences before abstraction", "Short, clearly sequenced tasks", "Everyday vocabulary bridged to subject-specific terminology", "Frequent, low-stakes checks for understanding"],
  },
  middle: {
    label: "Grades 7–8 · Middle",
    focus: ["Structured exploration of ideas, examples and problems", "Linking examples or evidence to explanations", "Explicit subject-specific vocabulary in context", "Reasoning prompts that ask learners to justify"],
  },
  secondary: {
    label: "Grades 9–10 · Secondary",
    focus: ["Subject-specific conceptual depth and precision", "Quantitative reasoning where appropriate", "Evaluation of evidence, methods and reasoning", "Assessment aligned to curriculum and examination demands"],
  },
};

export interface Domain { id: string; name: string; short: string; description: string; indicators: string[] }

export const DOMAINS: Domain[] = [
  { id: "curriculum", name: "Curriculum Alignment", short: "CA", description: "The lesson addresses the teacher-supplied learning outcome at the intended depth.", indicators: [
    "Objectives restate or directly operationalise the supplied learning outcome",
    "Content scope matches the outcome without drifting into unrelated topics",
    "Cognitive demand matches the action verb of the outcome",
    "Success criteria are traceable to the outcome",
  ]},
  { id: "science", name: "Scientific Integrity", short: "SI", description: "Scientific content is accurate, precise and free of misconceptions.", indicators: [
    "Facts, definitions and explanations are scientifically accurate",
    "Terminology and units are used correctly and consistently",
    "Common misconceptions are anticipated or not reinforced",
    "Simplifications are appropriate to the grade and flagged where needed",
  ]},
  { id: "pedagogy", name: "Pedagogical Coherence", short: "PC", description: "Activities are sequenced logically and build understanding.", indicators: [
    "Lesson phases follow a clear, logical progression",
    "Activities actively engage learners in the targeted thinking",
    "Prior knowledge is activated and connected to new content",
    "Time allocation per phase is realistic for the period length",
  ]},
  { id: "assessment", name: "Assessment and Feedback", short: "AF", description: "Learning is checked and feedback is planned.", indicators: [
    "Formative checks are placed at meaningful points",
    "Assessment items measure the stated outcome",
    "Feedback opportunities are explicit and actionable",
    "A closing check or exit task evidences learning",
  ]},
  { id: "inclusion", name: "Inclusion and Learner Responsiveness", short: "IL", description: "The lesson is accessible to diverse learners in the classroom.", indicators: [
    "Differentiation is provided for varied readiness levels",
    "Language support is offered (e.g. Urdu/English bridging, vocabulary aids)",
    "Contexts and examples are culturally relevant to learners in Pakistan",
    "Participation strategies include all learners, not only volunteers",
  ]},
  { id: "feasibility", name: "Feasibility and Responsible Use", short: "FR", description: "The lesson can be delivered safely and the AI output is used responsibly.", indicators: [
    "Required materials are low-cost and commonly available in schools",
    "Practical work includes appropriate safety guidance",
    "Class size and resource constraints are realistically considered",
    "AI-generated content is marked for teacher verification before use",
  ]},
];

/** Rating scale for each indicator. */
export const RATING_SCALE = [
  { value: 0, label: "Not evident" },
  { value: 1, label: "Emerging" },
  { value: 2, label: "Developing" },
  { value: 3, label: "Secure" },
] as const;

export const MAX_DOMAIN_SCORE = 4 * 3;
