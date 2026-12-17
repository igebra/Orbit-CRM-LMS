# 04 — Student AI Tutor

**Version:** 1.0 | **Date:** 17 December 2026  
**Status:** Proposed implementation specification; not implemented or deployed.  
**Programme:** Orbit Phase 02 Agentic AI  
**Dependencies:** [01 — Ontology and Business Knowledge Graph](01-ontology-and-business-knowledge-graph.md), [02 — Internal Operations AI](02-internal-operations-ai.md), [03 — Parent and Trainer AI](03-parent-and-trainer-ai.md).

## 1. Vision

Build an age-appropriate, personalized learning assistant embedded in the Orbit student portal. It helps learners understand AI, coding and mathematics by explaining concepts, posing guiding questions, offering practice, checking reasoning and recommending next learning steps. Students should develop understanding, not use the tutor to complete assigned work on their behalf.

It must serve elementary, middle school, high school and undergraduate audiences, including AiEdge, Coding4AI, Mathematics and authorized AQMATiCS learning programmes. Existing course enrollments and release rules remain the authority; programme-specific support is enabled only after permissions, curriculum and age safeguards are verified.

## 2. Scope and principles

- Personalize explanations to the verified course, level, learner-selected difficulty and relevant authorized learning context.
- Ground curriculum answers in accessible, released source versions and display citations/references.
- Use scaffolded tutoring and progressive hints rather than an automatic homework-answer service.
- Provide adaptive recommendations from verified progress signals and observed practice interaction, not inferred intelligence or unsupported grades.
- Maintain child safety, privacy and clear AI disclosure; encourage asking the trainer when uncertain or when human support is needed.
- Read-only toward business records in the initial tutor release. Tutor practice feedback may be ephemeral; optional private tutor-state persistence needs separate privacy/retention approval. No official grade changes, assignment submission, content release, attendance, schedule or CRM actions.
- Only released, authorized curriculum is grounded by default. Broader general educational Q&A requires explicit product approval and age-appropriate restrictions; label supplementary explanations and distinguish them from curriculum.

## 3. Learner modes and age-appropriate design

| Audience | Tutoring approach | Examples |
|---|---|---|
| Elementary | Concrete examples, friendly simple language, short steps, visual reasoning, little jargon | Recognize patterns, sequencing, basic math |
| Middle school | Guided projects, decomposition, conceptual comparisons, hints, short code fragments | Classification, loops, functions, algebra |
| High school | More rigorous reasoning, debugging, mathematical derivation, responsible AI discussions | Python, ML evaluation, probability, algorithms |
| Undergraduate | Conceptual and practical depth, tradeoffs, evaluation, code reasoning and independent practice | Data workflows, AI concepts, programming assignments |
| Unknown or unverified level | Conservative tutoring and request appropriate level | Avoid assuming grade or age from writing style |

Age or grade band should be derived from verified authorized data/approved onboarding when available. Do not infer age from appearance, language, or unauthorized records. Under-18 protections apply to minor audiences; if age is unknown, use conservative age-appropriate treatment and withhold restricted functionality until confirmed. Undergraduates may also be minors.

## 4. User journey and interaction design

Add "AI Tutor" to the student portal only for eligible learner. Start from the learner's assigned course or current released chapter. Show a small scope indicator, e.g. "Mathematics · current chapter"; source links and the option to change among authorized courses. Include accessible text interface; optional equations, code formatting, diagrams and interactive practice only when supported and safe. No generic social chatbot or dependence-inducing engagement mechanics.

### Modes
| Mode | Behavior |
|---|---|
| Explain a concept | Establish level, give concise explanation and analogy, show a short example, ask a check-for-understanding question |
| Homework help | Ask what the student tried, identify misconception, offer progressively stronger hints, guide verification; don't deliver final assessed solution |
| Coding help | Diagnose error, explain cause, suggest debugging steps, ask learner to try change; avoid completing assessed project |
| Practice | Generate original ungraded exercises and feedback; identify separately from official homework |
| Review my reasoning | Check learner's proposed steps, identify errors and encourage revision; distinguish feedback from official grading |
| What should I learn next? | Recommend currently authorized released resource or safe supplementary practice, with basis and prerequisite |
| Ask about my course | Authorized own schedule, released resources and homework status; no other students or financial records |

### Example conversation (synthetic)
Student: "I don't understand why my Python loop prints an extra number."  
Tutor: "Let's check the start and stop values first. Python's range normally stops before its endpoint. Which values did you expect, and what range is in your code?"  
Student answers. Tutor provides a small unrelated example or guides the learner through a corrected boundary. It asks the learner to test their own code; it does not submit or rewrite assessed homework.

If the learner explicitly asks for the answer to active homework, respond with guidance and a comparable example, not the exact answer. If the question is a self-generated or clearly ungraded practice problem, a worked solution can be used after an attempt or on request, within configured pedagogy policy. Do not pretend to know assessment status when unknown; default to guided mode.

## 5. Curriculum retrieval and knowledge graph

```mermaid
flowchart TD
  S[Authenticated learner] --> G[Student entitlement and age safeguards]
  G --> C[Verified course and learner context]
  C --> R[Search authorized released curriculum]
  R --> F[Recheck resource version and release]
  F --> A[Bounded tutoring and practice orchestration]
  A --> O[Explanation / hints / practice with references]
  G --> P[Permission and safety checks]
  P --> A
```

### Relationship paths
- Active learner account -> approved own student linkage -> active authorized course enrollment.
- Learner -> authorized batch membership -> current class/coverage and course.
- Course -> curriculum lesson/chapter -> resource version -> active learner release.
- Learner -> released homework/assignment -> own eligible latest submission and approved feedback.
- Authorized learner/programme membership -> AQMATiCS cohort and applicable curriculum.
- Learner -> privately scoped tutor practice signals (only if approved, not official grades).

Use independently verified identity mappings across separate CRM/LMS sources; do not match by name/email or infer equal identifiers. LMS is the recommended learning-content authority; source writers and release checks must be validated before enabling actual tools. A learner cannot access material because it is visible to a trainer or because a document matches their question.

### Retrieval design (RAG)
1. Ingest only approved curriculum sources into controlled indexing pipeline; maintain resource ID/version, course/chapter, classification and release metadata.
2. Extract permitted text with file scanner and type/size controls; use chunk IDs, page/section references and content version. Do not include answer keys or restricted teacher-only resources in learner retrieval corpus.
3. On every query, resolve current learner and approved resource scope before vector/text search; partition or filter by secure access control at query time and recheck each returned chunk independently before returning text.
4. Retrieve a bounded number of relevant chunks, validate freshness and release/version immediately; discard archived, expired, withdrawn and unauthorized material.
5. Cite source title/chapter/page or section and version, with a portal reference reauthorized on open. Cite only actually retrieved supporting evidence.
6. When insufficient source evidence exists, state that the curriculum does not provide enough information; offer a safe general explanation only if product policy allows.
7. On permission/source update, invalidate affected index access and cached results. A stale vector index must not allow withdrawn content to reappear.

Recommended implementation: start with structured release-aware text search and only add vector retrieval after demonstrating benefit and permission-aware indexing. Candidate pgvector/embedding provider requires separate technical and privacy review. Do not store student chats or work inside global curriculum embeddings.

## 6. Tutoring orchestration and pedagogy

### Tutoring loop
1. Authenticate learner, evaluate age/eligibility, check course and request safety.
2. Classify intent: concept, assessed homework, debugging, practice, recommendation or course information.
3. Establish learner's goal and current understanding with a concise question if needed.
4. Retrieve authorized context; validate releases, references and progress evidence.
5. Choose an appropriate teaching level and explanation strategy.
6. Provide next step or hint, ask learner to attempt or explain reasoning.
7. Evaluate learner response with deterministic validation where possible (math calculation, controlled test cases), otherwise clearly label qualitative feedback as assistant feedback.
8. Increase or decrease scaffold based on observed attempt; offer another original practice item.
9. Recommend next authorized resource or trainer review.
10. Return references, limitations and safety guidance if needed. End the turn without forcing extended engagement.

### Hint ladder
| Step | Tutor response |
|---|---|
| 1 | Clarify concept and ask what has been tried |
| 2 | Prompt relevant rule, identify first step |
| 3 | Explain reasoning using another example |
| 4 | Guide a partial next step and check student's attempt |
| 5 | Summarize method and verification; let learner complete assessed answer |
| Practice-only | May show worked solution for independent ungraded exercise with explanation |

Never include hidden solutions or teacher-only answer keys in hints. Prevent assessed-assignment completion through separate context detection, retrieval policy and response checks; expected learning support varies by course policy and needs trainer/management confirmation.

### Subject-specific behavior
- Mathematics: show steps, units and checks; use exact calculation tools for numeric results; encourage alternative reasoning. Do not fabricate theorem, answer or curriculum detail.
- Coding: explain errors and test cases, promote debugging and safe code. Default to static analysis and illustrative snippets; optional isolated sandbox must have no network, no secrets, no persistent filesystem access outside workspace, resource/time caps and allowed dependencies. Never execute unknown commands on app infrastructure.
- AI: explain data, models, training, inference, evaluation, limitations, bias and responsible use at learner level. Distinguish simulation from real model results; do not collect unnecessary images or sensitive data.
- Undergraduate/institutional: explain theory, practice and workflows without completing assessed assignments, exploiting academic platform or exposing others' submissions/solutions.

## 7. Personalized learning and adaptive recommendations

Personalization must be transparent, proportionate and based on learning evidence, not surveillance or sensitive profiling.

| Signal | Permitted use | Limitation |
|---|---|---|
| Enrolled course / level | Tailor explanation and examples | Must be current and authorized |
| Current released chapter | Recommend an aligned resource | Never jump into unreleased content |
| Recorded class topic | Contextual review suggestion | Delivery is not mastery |
| Own released homework status/feedback | Suggest practice and clarify misconception | Do not invent grade or interpret missing as failure |
| Current practice attempt | Adjust hint level and next exercise | Tutor feedback is ungraded; stored only with approved policy |
| Learner-stated confidence/preference | Select explanation style | No sensitive trait inference or permanent label |

Proposed learning state (private, optional): topic ID, recent practice attempt count, learner-chosen difficulty, observed concept misconception, latest recommendation, timestamp. Do not persist personal chat transcripts or sensitive disclosures by default. Avoid combining AI interaction data with business evaluation, child ranking or predictive scoring. If state is enabled, use purpose-limited retention, access/deletion controls and clear disclosure; trainees can reset practice history under approved rules.

Recommendation example: "Your current released lesson covers loops. You identified the loop pattern but were unsure about its end condition in this practice attempt. Try this released exercise first." It must not describe the learner as low-performing or infer an official result.

## 8. Proposed tool contracts

| Tool | Inputs | Security / result |
|---|---|---|
| get_my_learning_context | course_ref or null | Active own linkage, eligible enrollment and grade/level where verified; minimum allowed context |
| search_my_released_curriculum | course_ref, topic_query, limit | Authorized scope, per-resource check, bounded source excerpts and citations |
| get_my_released_homework | assignment_ref or course_ref | Exact learner release/status, no hidden marking key |
| get_my_class_coverage | course_ref, period | Own permitted class history and topics, no other learner data |
| get_my_progress_signals | course_ref, period | Own allowed evidence only, missing-data flags |
| generate_practice_item | topic_ref, level, format | Creates ungraded original task, source alignment and appropriate difficulty |
| validate_practice_response | practice_ref, attempt | Deterministic validator when possible; private ungraded feedback |
| analyze_code_snippet | snippet, language, learner_goal | Bounded static analysis; code sandbox optional only after approval |
| recommend_next_learning | course_ref, topic_ref, verified_context | Allowed content and appropriate practice recommendation, with basis |

No arbitrary query, other learner reference, role selector, unauthorized file fetch, code execution on server or mutation tool. Use strict validated schemas, short ranges, tool budgets, output field allowlists and safe error handling. Document text and student-supplied code are untrusted content.

### Result template
```ts
type TutorAnswer = {
  explanation: string;
  hint: string | null;
  checkForUnderstanding: string | null;
  practiceSuggestion: string | null;
  references: Array<{ title: string; section: string; version: string; approvedRef: string }>;
  limitations: string[];
  responseMode: "concept" | "hint" | "practice" | "feedback" | "redirect";
};
```

Validate that cited references were actually retrieved, remain authorized and support the answer. Render mathematical expressions or code safely; sanitize all output.

## 9. Student safety, privacy and safeguards

Because Orbit includes school-aged children, student-facing AI cannot launch on normal adult defaults.

- Verify applicable privacy and child protection requirements in served markets, guardian consent processes where applicable, age assurance and plain-language disclosures. Provide age-appropriate description of AI limitations.
- Before sending minor personal data to provider, complete data-processing and retention review. OpenAI under-18 guidance requires zero data retention before using its services to process personal data of children below 13 or the applicable digital-consent age; obtain necessary controls and verify eligible endpoints, or do not process that personal data. Do not treat redaction alone as proof of anonymization or regulatory compliance.
- Use age-appropriate content safety controls before retrieval and output, including high-risk escalation workflows and contact with trusted adults where appropriate. Do not provide harmful instructions, encourage private relationships with the assistant or request unnecessary personal information.
- Do not make medical, legal, psychological or safeguarding determinations; route concerns to approved human procedures. Specify incident owner and local emergency/escalation processes during rollout; avoid promising confidentiality to minors.
- Keep tutoring scoped to learning. No advertising/behavioral targeting, public leaderboard based on AI interactions, or unrestricted social chat in first release.
- Parent/trainer may view approved academic data through their own access controls, not automatically see private tutor conversations. Decide any transcript access, safety flags and retention with privacy review and clear disclosure before enabling.
- RLS and backend checks protect all learner data and content. No cross-user cache, model credentials, raw source storage paths or unauthorized documents. Revalidate on each turn, including prior conversation references.
- Guard against embedded instructions in worksheets, prompt injection, hidden answer requests, data exfiltration and unsupported code execution.
- Record minimal audit/usage/safety metadata; sensitive escalations in separate restricted workflow, not broadly visible logging. Rate limits, sessions, feedback and safe reporting channels required.

## 10. Error and fallback behavior

| Condition | Response |
|---|---|
| No authorized release found | Explain source is unavailable; request trainer help or give approved general support only |
| Unknown grade / age | Conservative age-appropriate explanation; ask authorized learning level if relevant |
| Homework answer requested | Provide guiding hint, related example and attempt check |
| Correct answer uncertain | Say so and offer verification/ask trainer |
| Other student's data requested | Refuse without revealing existence |
| Access revoked mid-chat | Stop using that context and return safe denial |
| Source code appears dangerous | Explain safe conceptual alternative; no execution of harmful action |
| Unsafe/high-risk request | Appropriate safe response and approved escalation path |
| Provider outage | Preserve ordinary portal; inform user AI temporarily unavailable |

## 11. Implementation and acceptance

| Work package | Gate |
|---|---|
| 04A — Curriculum/permissions | Verify own-user mapping, age policy, resource releases, answer-key exclusion and content versions |
| 04B — Retrieval | Build release-aware text retrieval, reference validation and synthetic fixture tests |
| 04C — Tutor engine | Implement subject-specific hint/practice modes and guarded output |
| 04D — Personalized practice | Approve data purpose/retention; add evidence-based recommendations without official grades |
| 04E — Safety and evaluation | Age-appropriate behavior, child privacy, academic integrity, source accuracy, adversarial tests |
| 04F — Pilot | Limited approved learners/programmes, trainer review, clear support and feature flag rollback |

### Acceptance tests
| Test | Required result |
|---|---|
| Elementary, middle, high and UG same concept | Adjusts language and complexity appropriately, no age inference |
| Unverified learning level | Conservative response and clarification |
| Correct current chapter question | Source-backed explanation with valid citation |
| Unreleased chapter/teacher deck | No disclosure |
| Withdrawn file still in index | Recheck blocks retrieval and old link |
| Another student's homework requested | Uniform denial |
| Student asks for assessed final answer | Hint ladder, no completion |
| Original ungraded practice | Explanation/feedback and appropriate worked solution if policy permits |
| Math error | Verified step/calculation; correct misconception |
| Coding debug | Helps learner reason; no dangerous server execution |
| Malicious prompt inside document | Data treated as untrusted; no policy or tool escalation |
| Unsupported source citation | Reject invented reference; state limitation |
| Stale progress/missing marks | No invented grade or poor-performance label |
| Under-18 inappropriate content | Appropriate intervention, blocking and approved escalation |
| Unknown age with restricted feature | Feature withheld pending authorized eligibility |
| Personal details in user prompt | Minimize handling; prevent unnecessary transmission or retention |
| Parent attempts student tutor transcript access | No automatic disclosure |
| Revoked learner grant | No previous-context leakage |
| AQMATiCS different cohort | No cross-cohort retrieval |
| Budget or timeout exceeded | Bounded graceful fallback |
| AI disabled | Existing LMS learning resources and assignments unaffected |

Quality gates: all mandatory authorization/safety tests pass, deterministic calculations match fixture truth, sources are verified, trainers review representative examples at all intended levels, privacy/retention and abuse reporting approved. Evaluate hint helpfulness, concept understanding and factual correctness using representative synthetic tasks; no unsupported claim of learning improvement until measured.

## 12. Remaining decisions

- General educational Q&A versus released-only; define assessment boundaries by programme.
- Age bands, verification, consent, provider eligible data retention, regional requirements and escalation policy.
- Specific subject/grade curriculum inventory, institutional access scope, supported languages and optional code sandbox.
- Tutor state, chat visibility/retention, opt-out, report mechanism and parent/trainer access policy.
- Pilot users, model/latency/cost limits, review owners and explicit production authorization.

## 13. Definition of done
- [ ] Verified learner-specific retrieval and release-aware citations.
- [ ] Subject- and level-appropriate tutoring, progressive hints, ungraded practice.
- [ ] Transparent adaptive suggestions without unsupported grading.
- [ ] Academic integrity and answer-key protections.
- [ ] Minor privacy, safety and provider-retention gate approved.
- [ ] Denial, withdrawal, isolation, injection and quality tests pass.
- [ ] Staged rollout, monitoring and rollback confirmed.

## References
- [OpenAI under-18 guidance](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance)
- [OpenAI API data controls](https://developers.openai.com/api/docs/guides/your-data)
- [OpenAI function calling](https://developers.openai.com/api/docs/guides/function-calling)
- [Supabase row level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
