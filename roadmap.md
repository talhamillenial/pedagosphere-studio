# PedagoSphere update

- [x] Replace science-only audience wording and offer cross-discipline subject choices.
- [x] Make the seven required sections the complete main navigation.
- [x] Add a separate Critical-Error Review page with an honest development state.
- [x] State the science-only initial TRACE–R evaluation scope without cross-subject validation claims.
- [x] Verify routing, subject choices, desktop/mobile navigation, and the existing lesson flow.

## Gemini lesson generation

- [x] Inspect the saved lesson configuration and existing backend setup.
- [x] Add one secure server-side Gemini generation function using the exact model identifier `gemini-3.8-flash`.
- [x] Display validated lesson plans with loading, success and useful error states in the existing Designer.
- [x] Verify focused tests, the production build, the Studio-to-Designer browser flow and backend error handling.
- [x] Verify a real Gemini lesson response using the existing backend secret.

## Research prototype completion

- [x] Replace the placeholder rubric with the specified 24 indicators and 1–4 scoring scale.
- [x] Add secure, structured Gemini TRACE–R evaluation with grounded evidence and critical-error findings.
- [x] Persist original and revised lessons, evaluations, teacher decisions, timestamps, model and framework version in browser storage.
- [x] Build teacher recommendation decisions and direct lesson revision without overwriting the original.
- [x] Add independent reassessment and before-and-after score and critical-issue comparisons.
- [x] Complete Research & Methodology with the required limitations and curriculum context fields.
- [x] Add focused scoring, comparison, validation and workflow tests.
- [x] Verify real Gemini evaluation: exact lesson sources produced an accepted 24-indicator result displayed with model and framework version.
- [x] Verify teacher decisions, revision, real Gemini reassessment and comparison; both 24-indicator evaluations and the original lesson remain independently preserved, desktop/mobile comparison renders, seven mobile links and no page errors.
- [x] Verify all eight pages on mobile, seven navigation links, safe generation errors, and original-version preservation tests.
- [x] Bound stalled evaluation requests to two minutes; timeout test and browser retry-error checks pass without substituted results.

- [x] Switch lesson generation to OpenAI (Responses API, strict JSON Schema); evaluation stays on Gemini
- [ ] Verify a real OpenAI-generated lesson end to end — blocked: OpenAI account has no credit (insufficient_quota)
