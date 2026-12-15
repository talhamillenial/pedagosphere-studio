# PedagoSphere
### An Intelligent Platform for Instructional Design and Evaluation
**Powered by the TRACE–R Evaluation Framework**

PedagoSphere is an AI-assisted instructional design and lesson evaluation platform developed to support teachers in designing, reviewing, and refining classroom lesson plans.

The platform combines AI-assisted lesson generation with a structured, teacher-guided evaluation process. Its purpose is not simply to generate lesson plans, but to encourage curriculum alignment, pedagogical quality, evidence-based review, and continuous improvement through human oversight.

PedagoSphere is designed for teachers working across subjects in Grades 5–10 in Pakistani school education. The TRACE–R research framework was initially developed around the evaluation of Science lesson plans at the Grades IX–X level.

---

## 1. Project Overview

Teachers increasingly have access to generative AI tools that can produce lesson plans in seconds. However, generated content may contain curriculum misalignment, weak learning objectives, unsuitable teaching strategies, inaccurate information, or assessment activities that do not adequately measure learning.

PedagoSphere addresses this challenge by bringing lesson generation and structured evaluation into a single workflow.

The platform enables teachers to:

- Generate lesson plans using AI.
- Provide relevant classroom and curriculum information.
- Evaluate generated lesson plans through the TRACE–R framework.
- Review evidence-based evaluation findings.
- Identify critical errors requiring correction.
- Revise lesson plans using evaluation recommendations.
- Reassess revised lesson plans to support continuous improvement.

The platform positions AI as an instructional support tool rather than a replacement for professional teacher judgement.

## 2. Project Objectives

The key objectives of PedagoSphere are to:

1. Support teachers in developing structured lesson plans through AI-assisted instructional design.
2. Encourage alignment between learning objectives, teaching activities, and assessment strategies.
3. Introduce a systematic framework for evaluating AI-generated lesson plans.
4. Support evidence-based teacher review and revision.
5. Identify critical errors that require correction before a lesson plan is considered ready.
6. Promote responsible and reflective use of generative AI in educational settings.

## 3. Key Features

### AI Lesson Designer

The AI Lesson Designer enables teachers to generate lesson plans based on their instructional requirements.

Teacher inputs include relevant lesson configuration details, such as:

- Grade level
- Subject
- Topic
- Lesson duration
- Curriculum context
- Learning objectives
- Classroom and instructional requirements

The system uses these inputs to generate a structured lesson plan.

### TRACE–R Evaluation

TRACE–R is the evaluation framework powering PedagoSphere's lesson-plan assessment workflow.

It provides a structured approach to reviewing AI-generated lesson plans against defined instructional quality indicators.

The research framework includes:

- Six evaluation domains.
- Twenty-four evaluation indicators.
- A four-point evaluation scale.
- Evidence-based assessment.
- Recommendations for improvement.

The evaluation process is designed to support teacher judgement rather than replace it.

### Critical Error Review

PedagoSphere incorporates a critical-error review mechanism.

A critical confirmed issue, such as a scientific, safety, curriculum, or privacy-related error, can override an otherwise satisfactory evaluation result.

Such a lesson plan is classified as Not Ready until the identified issue has been corrected and the plan has undergone reassessment.

### Teacher Review and Revision

Teachers can examine evaluation findings, review recommendations, and revise their lesson plans.

This keeps teachers actively involved in the instructional design process.

### Reassessment and Reports

Following teacher revision, the lesson plan can be evaluated again.

This creates an iterative improvement cycle in which the quality of a lesson plan is reviewed after corrective action.

## 4. TRACE–R Evaluation Framework

TRACE–R stands for:

**Teacher Review, Alignment, Correction and Evaluation — Reassessment.**

The framework provides a structured process for evaluating and refining AI-generated lesson plans.

Its central principle is that AI-generated instructional content should undergo systematic review before classroom implementation.

The framework follows these stages:

| Stage | Description |
|---|---|
| Teacher Review | The teacher reviews the generated lesson and its instructional context. |
| Alignment | The lesson is examined against the relevant evaluation criteria. |
| Correction | Identified weaknesses and critical errors are addressed. |
| Evaluation | The lesson is assessed using the TRACE–R indicators. |
| Reassessment | The revised lesson undergoes another evaluation. |

### Evaluation Domains

The six evaluation domains are:

1. Curriculum Alignment
2. Scientific Integrity
3. Pedagogical Coherence
4. Assessment and Feedback
5. Inclusion and Learner Responsiveness
6. Feasibility and Responsible Use

Each domain contains four observable indicators, making a total of twenty-four indicators.

The indicators are assessed using a four-point evaluation scale. Evaluation findings are supported by evidence and recommendations.

Critical confirmed errors are treated as mandatory correction points rather than ordinary weaknesses that can be offset by a high overall score.

**Research scope:** The original TRACE–R research rubric focuses on Science lesson plans for Grades IX–X. Its application to other grades and subjects should be treated as an extension requiring further validation.

## 5. Platform Workflow

The PedagoSphere workflow follows five interconnected stages:

**Design → Generate → Evaluate → Teacher Review → Reassess**

1. **Design:** The teacher provides the lesson configuration and instructional requirements.
2. **Generate:** The AI Lesson Designer produces a structured lesson plan.
3. **Evaluate:** TRACE–R assesses the lesson against its evaluation indicators.
4. **Teacher Review:** The teacher examines findings, addresses weaknesses, and makes revisions.
5. **Reassess:** The revised lesson is evaluated again to examine improvements and unresolved issues.

The workflow maintains teacher involvement throughout the process.

## 6. Technology and System Architecture

PedagoSphere is developed as a web-based application using a modern application development workflow.

The project uses the following technologies and services:

| Component | Technology / Service | Purpose |
|---|---|---|
| Application development | Lovable | Development and application workflow |
| Programming language | TypeScript | Application logic and type safety |
| Frontend | React | User interface and interaction |
| AI integration | Google Gemini API | AI-assisted instructional functionality |
| Backend services | Server-side functions | Secure processing of application requests |
| Data services | Supabase / Lovable Cloud | Application data and backend services |
| Source control | GitHub | Version control and project collaboration |
| Deployment | Lovable hosting | Access to the deployed prototype |

### AI Integration and Data Handling

AI requests are processed through server-side functions.

API credentials are maintained as backend environment secrets rather than embedded in frontend code or committed to the public repository.

The platform uses structured output requirements and validation to support consistent lesson-plan generation and evaluation.

## 7. Research and Educational Contribution

PedagoSphere addresses an important concern associated with generative AI in education: the quality and instructional suitability of AI-generated lesson plans.

Although generative AI can assist with lesson preparation, generated content requires critical examination before it is used in actual classrooms.

The project contributes a teacher-guided approach that combines AI-assisted lesson generation with a structured evaluation and revision framework.

Its educational contribution is centred on:

- Human oversight in AI-assisted instructional design.
- Structured evaluation of generated lesson plans.
- Curriculum and pedagogical alignment.
- Evidence-based recommendations.
- Critical-error identification.
- Continuous improvement through teacher revision and reassessment.

The project aims to support more responsible and reflective integration of generative AI into teaching practice.

## 8. Intended Users

PedagoSphere is intended primarily for:

- School teachers.
- Subject teachers.
- Instructional designers.
- Academic coordinators.
- Educational researchers.
- Institutions exploring responsible AI integration in education.

The platform is designed for Grades 5–10 and is intended to support teachers across different subjects.

The research evaluation framework should be interpreted within its original validation scope.

## 9. Accessing the Application

**Live Application:**

https://pedagospherelovableapp.lovable.app/

**GitHub Repository:**

https://github.com/talhamillenial/pedagosphere-studio

The live application provides access to the deployed prototype, while the GitHub repository contains its source code and project documentation.

## 10. Local Development and Setup

The following instructions describe the general setup requirements. Exact commands should be confirmed against the current repository configuration.

### Prerequisites

- Node.js compatible with the project's configured version.
- npm or the package manager specified by the repository.
- Access to the required backend services.
- A valid Gemini API key for deployments configured to use Gemini.

### Installation

Clone the repository:

```bash
git clone https://github.com/talhamillenial/pedagosphere-studio.git
```

Navigate to the project directory:

```bash
cd pedagosphere-studio
```

Install dependencies:

```bash
npm install
```

Run the development server using the script configured in `package.json`:

```bash
npm run dev
```

### Environment Configuration

Configure the required environment variables through the appropriate development or deployment environment.

For a Gemini-enabled deployment, the relevant configuration includes:

```env
GEMINI_API_KEY=your_gemini_api_key
```

No API keys, passwords, database credentials, or other sensitive configuration values were exposed to GitHub.


## 11. Testing and Validation

Testing covered the major components of the platform, including:

- Lesson configuration validation.
- AI-generated lesson structure.
- Lesson timing validation.
- Structured response parsing.
- TRACE–R evaluation output.
- Evaluation evidence and recommendations.
- Critical-error identification.
- Teacher revision workflow.
- Reassessment functionality.

Automated test results and build status should be reported using the actual results from the submitted repository version.

A successful application build does not, by itself, establish that a live AI API integration has been successfully tested.

## 12. Limitations

PedagoSphere is a developing educational technology prototype.

Its current and future development should account for the following limitations:

- AI-generated lesson plans may contain inaccuracies and require teacher verification.
- API availability, response time, and usage limits may affect generation and evaluation.
- Evaluation outcomes depend on the quality of the defined criteria and available evidence.
- The original TRACE–R research rubric has a defined subject and grade-level scope.
- Broader application of the framework requires additional validation.
- Human oversight remains essential before classroom implementation.

## 13. Future Development

Potential areas for future development include:

- Broader validation of TRACE–R across subjects and grade levels.
- Expanded curriculum alignment for different educational contexts.
- Improved teacher feedback and revision tools.
- More comprehensive evaluation reporting.
- Additional accessibility and Universal Design for Learning considerations.
- Longitudinal evaluation of teacher use and lesson-plan quality.
- Improved monitoring of AI-generated content and critical errors.

## 14. Academic Project Information

**Project:** PedagoSphere — An Intelligent Platform for Instructional Design and Evaluation

**Evaluation Framework:** TRACE–R

**Academic Context:** MS Innovative Technologies in Learning (MS-ITL)

**Institution:** National University of Sciences and Technology (NUST)

**Project Focus:** Teacher-guided evaluation and refinement of AI-generated lesson plans.

## 15. Original Project Development

PedagoSphere was developed using [Lovable](https://lovable.dev/), an AI-powered application development platform.

The application source code is maintained in GitHub, enabling version control, development tracking and continued application development.

**Lovable Project:**

https://lovable.dev/projects/06cb48c7-01e9-4542-8183-6b1fc7d304c8

## 16. Acknowledgement

PedagoSphere is developed as an academic and practical exploration of responsible generative AI integration in education.

The project emphasises the importance of combining technological capabilities with pedagogical judgement, structured evaluation, and continuous teacher-led improvement.

---

**PedagoSphere — Supporting better instructional design through responsible AI and teacher-guided evaluation.**
