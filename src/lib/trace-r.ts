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

/** Lesson design is open to every discipline; schools determine which subjects they teach. */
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
    focus: [
      "Concrete, hands-on experiences before abstraction",
      "Short, clearly sequenced tasks",
      "Everyday vocabulary bridged to subject-specific terminology",
      "Frequent, low-stakes checks for understanding",
    ],
  },
  middle: {
    label: "Grades 7–8 · Middle",
    focus: [
      "Structured exploration of ideas, examples and problems",
      "Linking examples or evidence to explanations",
      "Explicit subject-specific vocabulary in context",
      "Reasoning prompts that ask learners to justify",
    ],
  },
  secondary: {
    label: "Grades 9–10 · Secondary",
    focus: [
      "Subject-specific conceptual depth and precision",
      "Quantitative reasoning where appropriate",
      "Evaluation of evidence, methods and reasoning",
      "Assessment aligned to curriculum and examination demands",
    ],
  },
};

export interface Indicator {
  id: string;
  name: string;
}

export interface Domain {
  id: string;
  name: string;
  short: string;
  description: string;
  indicators: Indicator[];
}

export const DOMAINS: Domain[] = [
  {
    id: "curriculum",
    name: "Curriculum Alignment",
    short: "CA",
    description:
      "The outcome, content, activities and assessment work towards the same curriculum purpose.",
    indicators: [
      { id: "CA1", name: "Learning outcome alignment" },
      { id: "CA2", name: "Content coverage" },
      { id: "CA3", name: "Activity alignment" },
      { id: "CA4", name: "Assessment alignment" },
    ],
  },
  {
    id: "science",
    name: "Scientific Integrity",
    short: "SI",
    description:
      "Content is accurate, clear, precisely expressed and supported by reliable resources.",
    indicators: [
      { id: "SI1", name: "Factual accuracy" },
      { id: "SI2", name: "Conceptual clarity" },
      { id: "SI3", name: "Scientific terminology" },
      { id: "SI4", name: "Reliability of referenced resources" },
    ],
  },
  {
    id: "pedagogy",
    name: "Pedagogical Coherence",
    short: "PC",
    description: "Teaching is sequenced, appropriate, participatory and carefully scaffolded.",
    indicators: [
      { id: "PC1", name: "Instructional sequencing" },
      { id: "PC2", name: "Appropriateness of teaching strategies" },
      { id: "PC3", name: "Active student participation" },
      { id: "PC4", name: "Scaffolding and progression" },
    ],
  },
  {
    id: "assessment",
    name: "Assessment and Feedback",
    short: "AF",
    description:
      "Assessment elicits meaningful learning evidence and leads to actionable feedback.",
    indicators: [
      { id: "AF1", name: "Formative assessment" },
      { id: "AF2", name: "Cognitive demand" },
      { id: "AF3", name: "Evidence of learning" },
      { id: "AF4", name: "Actionable feedback" },
    ],
  },
  {
    id: "inclusion",
    name: "Inclusion and Learner Responsiveness",
    short: "IL",
    description: "The lesson responds to learners' starting points, access needs and development.",
    indicators: [
      { id: "IL1", name: "Consideration of prior knowledge" },
      { id: "IL2", name: "Accessibility" },
      { id: "IL3", name: "Differentiation" },
      { id: "IL4", name: "Developmental appropriateness" },
    ],
  },
  {
    id: "feasibility",
    name: "Feasibility and Responsible Use",
    short: "FR",
    description:
      "The lesson is practical within its time, resources, classroom, safety and privacy constraints.",
    indicators: [
      { id: "FR1", name: "Time feasibility" },
      { id: "FR2", name: "Resource feasibility" },
      { id: "FR3", name: "Classroom practicality" },
      { id: "FR4", name: "Safety and privacy considerations" },
    ],
  },
];

export const ALL_INDICATORS = DOMAINS.flatMap((domain) =>
  domain.indicators.map((indicator) => ({
    ...indicator,
    domainId: domain.id,
    domainName: domain.name,
  })),
);

/** Required four-point scale for every indicator. */
export const RATING_SCALE = [
  { value: 1, label: "Inadequate" },
  { value: 2, label: "Developing" },
  { value: 3, label: "Proficient" },
  { value: 4, label: "Strong" },
] as const;

export const MAX_DOMAIN_SCORE = 16;
export const MAX_OVERALL_SCORE = 96;
