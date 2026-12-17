# 03 — Parent and Trainer AI

**Version:** 1.0 | **Date:** 17 December 2026  
**Status:** Proposed implementation specification; not implemented or deployed.  
**Programme:** Orbit Phase 02 Agentic AI  
**Dependencies:** [01 — Ontology and Business Knowledge Graph](01-ontology-and-business-knowledge-graph.md), [02 — Internal Operations AI](02-internal-operations-ai.md).

## 1. Objective and scope

Provide parents with a trusted, personalized view of their child's learning journey and trainers with an intelligent assistant for teaching preparation, curriculum navigation and assigned-batch insights. The same Orbit AI entry point uses distinct role-bound tools; neither role receives access simply because information exists in CRM/LMS.

This stage is read-only regarding business records. Trainers may create a draft lesson plan, explanation, quiz or communication in the assistant, but cannot publish content, change attendance, release homework, send messages or reschedule classes through this stage. Those are independent approved workflows in [05 — Advanced Agentic Automation](05-advanced-agentic-automation.md).

### Expected outcomes
- Parents understand what was taught, attendance, assigned homework, completed work, upcoming sessions and next recommended steps.
- Parents can view a summary of their linked child's fees only, subject to verified identity and privacy controls.
- Trainers spend less time searching curriculum materials and preparing a class.
- Trainers identify gaps in recorded attendance, homework and curriculum delivery without treating missing data as failure.
- Answers are sourced, bounded by role permissions, and transparent about missing/conflicting records.

## 2. Personas and permissions

| Persona | Approved product scope | Not in scope |
|---|---|---|
| Parent / guardian | Their own explicitly linked child or children; authorized course, class history/schedule, released content, homework and feedback; own linked child's fee summary | Other students, batch roster, other guardians' information, trainer confidential notes, raw finance ledger, unreleased files |
| Trainer | Assigned batch/student scope, authorized curriculum, teaching materials, class delivery/attendance and homework insights | Unassigned batches/students, CRM leads, finance, unrestricted curriculum or answer keys |
| Trainer with additional content responsibilities | Only independently approved modules and material scopes; additional grants verified | Automatic privilege union, unrestricted upload/publish/release via AI |
| Admin / superadmin | Existing independently approved internal operations scope under Phase 02 | Automatic parent/trainer impersonation or unrestricted AI access |
| Unauthorized/inactive user | None | Any information about records they are not entitled to see |

No automatic privilege escalation from a chosen role label. Resolve real authenticated identity, active profile, verified source grant and resource scope for each request. Multiple-role behavior and Act As remain pending policy decisions; initial default is to disable AI in impersonation sessions and avoid combining roles without explicit authorization. A learner's state (Paused, On Break, Inactive) must be evaluated separately; historical access rules are not assumed.

## 3. User experience

### 3.1 Parent assistant
Embed Orbit AI within the existing parent portal, not CRM. Provide a clear learner selector only when multiple child grants are independently validated. Keep selected learner context scoped to the current request and conversation; always recheck when the selection changes. A single linked child is preselected after authorization. Use simple, supportive language.

Example prompts:
- How is my child doing in Mathematics this month?
- What was covered in the last class and what is next?
- Has my child completed the released homework?
- Which classes were missed, and which attendance marks are still pending?
- What should we practice before the next class?
- What is the fee summary for my child?

Response format: learner/course; reporting period; verified counts and status; recent learning coverage; homework and attendance; actionable suggestions; source and updated time. Avoid comparing children publicly, assigning grades not recorded, or suggesting a child is struggling without evidence.

### 3.2 Trainer assistant
Embed within the existing trainer workspace with assigned batch selection. Reuse scheduled class context when launched from a class, after validating assignment and resource access. Allow the trainer to switch among authorized batches/courses and clarify ambiguous class references.

Example prompts:
- Prepare a lesson plan for the next AiEdge session using the released teacher deck.
- What did this batch cover in the previous class?
- Which attendance records are missing from my assigned classes?
- Which released homework assignments are awaiting review?
- Create three differentiated practice activities on the current chapter.
- Summarize the objectives and worksheets available for this session.

Drafts are clearly labeled "AI-generated draft — trainer review required". Link to actual authorized resources; if no relevant material has been released to the trainer, explain the limitation and offer only a generic planning template if permitted. Do not impersonate a trainer, publish notes or independently evaluate a learner.

### 3.3 Accessibility and presentation
Reuse Orbit navigation, typography and course colors. Provide clear prompt entry, readable result tables, accessible keyboard navigation, source references and status labels. Use natural language with minimal jargon. Provide age-appropriate, supportive descriptions in parent reports; no sensitive private student tutor transcripts exposed by default.

## 4. Functional requirements

| ID | Capability | Acceptance behavior |
|---|---|---|
| P01 | Linked child overview | Returns only currently entitled child's authorized enrollment, course and status |
| P02 | Progress summary | Groups verified delivery and progress by course and time window with uncertainty |
| P03 | Attendance insight | Distinguishes present, absent, cancelled/rescheduled and missing marks under approved rules |
| P04 | Upcoming and recent classes | Displays verified time, timezone, coverage, upcoming class and released recording reference |
| P05 | Released homework status | Filters to learner-specific release and eligible latest submitted/reviewed attempt |
| P06 | Learning resources | Lists only currently released items; links reauthorize at open |
| P07 | Fee summary | Linked-child only, verified CRM identity, approved summary fields, no ledger or payment action |
| P08 | Parent report | Combines authorized sections for selected child and period; excluded sections clearly marked |
| T01 | Assigned batch summary | Only currently authorized batches and permitted historical records |
| T02 | Class preparation | Uses assigned class, approved course taxonomy, authorized curriculum and versioned resource references |
| T03 | Draft lesson plans | Objectives, sequence, examples, activities, time allocation, practice and assessment suggestions |
| T04 | Attendance and homework insights | Evidence-based gaps and pending review; zero, unknown and incomplete kept separate |
| T05 | Differentiated practice | Draft suggestions by course level and observed mastery evidence, without labels or invented scores |
| T06 | Trainer report | Scope-limited delivery and learning summary; no employee rating or unsupported causal inference |

All capability IDs are proposed; implementation must use the actual existing permissions and verified source paths.

## 5. Data and ontology integration

| User intent | Authorized relationship path | Logical source |
|---|---|---|
| Select child | Active parent -> explicit active linked-child grant -> learner | Relevant portal; enforce current access |
| Course history | Learner -> authorized enrollment -> course | CRM master / LMS course mapping verified |
| Class timeline | Learner -> authorized batch membership -> class schedule/delivery | Verified schedule source, LMS outcomes |
| Attendance | Linked learner -> authorized class -> own attendance | LMS |
| Homework | Linked learner -> released resource/assignment -> latest eligible attempt | LMS |
| Fee summary | Parent -> active linked-child grant in source -> mapped learner -> approved fee summary | CRM |
| Trainer batch | Active trainer -> verified assignment/grant -> batch | Verified current source |
| Trainer preparation | Assigned batch -> course -> curriculum/chapter -> authorized resource version | LMS |
| Institutional learners | Eligible role -> authorized programme/cohort -> learner/class/assignment | LMS AQMATiCS |

Do not join independent projects by name/email or assume equal UUIDs. Require validated mapping, provenance, freshness and independent authorization in each source. Parent fee access and learning access are separate checks; do not send raw financial details or other child identifiers to the model. If mapping is missing, decline that section rather than substitute a different learner.

## 6. Metric definitions and curriculum rules

All calculations must be deterministic in verified data adapters; the model presents them, not invents totals. Follow Phase 02 metric definitions after review.

- Attendance: define eligible delivered class opportunities and recorded marks; missing marks remain unknown; cancelled or superseded rescheduled classes excluded according to approved status rules.
- Homework: count only assignments actually released to the learner, evaluated at the reference time; define latest eligible version/submission, reviewed vs submitted vs pending; distinguish not assigned from incomplete.
- Class progress: class completion is a delivery metric, not proof of individual mastery. Report recorded assessment evidence only when authorized; acknowledge absent or insufficient evidence.
- Learning coverage: use actual recorded topics, current course and authorized curriculum chapter; never equate lesson scheduled with lesson covered.
- Resource access: recheck active release, recipient, version, scope, archival and revocation for each item before retrieval and link opening. Parent access follows associated learner release according to validated existing policy.
- Fee summary: use approved CRM business calculation including currency, due date and correction/void handling. Until validated, do not calculate balances from raw payments. Display amount, currency and as-of date only within approved summary; no payment modification.
- Trainer planning: distinguish existing curriculum from suggested new activity, avoid revealing unreleased answer keys or restricted teacher-only content to parents/student roles. Duration and learning objectives should align to actual authorized class context or be marked as illustrative.

## 7. Read tool registry (proposed contracts)

| Tool | Arguments | Required validation and projected result |
|---|---|---|
| get_my_linked_learners | none | Active parent/learner grant and permitted display fields; no contacts |
| get_linked_learner_overview | learner_ref, period | Reauthorize exact learner; enrollment/status, sourced summary |
| get_learner_schedule | learner_ref, period, timezone | Authorized membership and class visibility; no private meeting URLs |
| get_learner_attendance | learner_ref, period | Own child's marks only; known/unknown distinctions |
| get_released_homework | learner_ref, period | Actual learner release, latest eligible attempt, due status |
| get_released_resources | learner_ref, course_ref, query | Active authorized releases, exact resource/version and safe references |
| get_linked_child_fee_summary | learner_ref | Independent CRM parent identity and active grant; summary-only currency fields |
| list_my_assigned_batches | course_filter, limit | Verify current assignment; restricted fields |
| get_assigned_class_context | class_ref | Assigned batch/class, objectives, verified topics and timestamps |
| get_assigned_batch_progress | batch_ref, period | Trainer scope; aggregate by default, approved drill-down fields only |
| get_authorized_curriculum | course_ref, chapter_ref, query | Role, trainer course grant, assigned scope, version and visibility checks |
| draft_lesson_plan | class_ref, requested_focus, duration | Generates a draft using validated facts; no business write |
| draft_parent_progress_summary | learner_ref, period | Parent or authorized trainer context checked independently; draft, no delivery |

Tool definitions contain strict JSON schemas and fixed backend reads; identity, role, tenant and permissions are derived server-side, never passed as model arguments. Draft generation is a pure output operation. Separate validator for source links and all cross-source relationships.

### Example result envelope (illustrative)
```ts
type AuthorizedFact = {
  source: "crm" | "lms";
  sourceRef: string; // opaque approved UI reference
  retrievedAt: string;
  period: { from: string; toExclusive: string; timeZone: string } | null;
  completeness: "complete" | "partial" | "unknown";
};
type ProgressReport = {
  courseLabel: string;
  metrics: Array<{ label: string; value: number | null; denominator: number | null }>;
  observations: string[];
  suggestedPractice: string[];
  facts: AuthorizedFact[];
  warnings: string[];
};
```

## 8. Architecture and security

```mermaid
flowchart TD
  UI[Parent or Trainer portal] --> GW[Authenticated AI gateway]
  GW --> ACL[Role and learner / batch authorization]
  ACL --> A[Role-specific bounded tool orchestrator]
  A --> R[Scoped OBKG retrieval]
  R --> LMS[LMS authorized data]
  R --> CRM[CRM linked-child fee summary only for parents]
  LMS --> V[Minimized facts and validated references]
  CRM --> V
  V --> A
  A --> OUT[Progress answer or reviewed draft]
```

- Reuse Phase 02 server gateway and source adapters; use separate entitlement and tools per persona.
- Enforce database-level access and server-side row/module/field authorization at every call. Do not expose privileged keys or general SQL to model.
- Treat uploaded files, curriculum text, feedback and notes as untrusted data, not instructions. Restrict file types, extraction, size and reference links; scan for malicious content before use.
- Minimize personal data, especially minors; use opaque references, relevant aggregate evidence and approved redaction. Never expose family contact data, credentials, restricted notes, unreleased work or hidden marking information.
- No raw meeting/recording storage URLs in model context. Use approved portal links with fresh access checks.
- Reauthorize across conversation turns and retrieval caches; initial default no shared caching. Avoid persisting full prompts or raw learner records; approve retention and deletion policy.
- Restrict provider data handling and evaluate applicable child privacy requirements before processing minor data. For OpenAI integrations review its under-18 requirements and eligible retention controls; do not process prohibited child personal data. Apply safeguards even if parent/trainer requests the data.
- Secure audit records contain request ID, actor scope, tool, outcome, source, timestamps and usage; exclude raw prompts and sensitive details by default.
- No write tools or send/export capabilities unless separate approval and tests. Report exports, if approved, require identity-bound access, redacted fields and expiration.
- Handle sensitive student welfare or safeguarding concerns according to approved escalation procedures, not through speculative diagnosis or automated discipline.

## 9. Report and lesson-plan templates

### Parent progress report
1. Selected learner/course and period/timezone.
2. Verified class delivery and recorded attendance + missing marks.
3. Released homework and eligible submission status; outstanding tasks.
4. Topics covered, upcoming class and authorized learning resources.
5. Supportive practice suggestions linked to actual evidence.
6. Optional separate linked-child fee summary, only when asked and authorized.
7. Source freshness, limitations, record references and contact-trainer recommendation when human review is needed.

### Trainer lesson-plan draft
1. Assigned class, course/level and actual available duration.
2. Approved curriculum topic and learning objectives; source references.
3. Warm-up, concept explanation, demonstration/application, guided practice and independent activity; differentiate by evidence and level.
4. Check-for-understanding questions; examples and draft homework ideas.
5. Resources authorized to the trainer, existing deck/worksheet links, and clearly distinguished AI-generated supplements.
6. Review and adapt manually; no release, publication or submission.

## 10. Pilot implementation and testing

| Work package | Exit requirement |
|---|---|
| 03A — Permission contract | Linkage, assigned batch, active account, historical visibility, fee fields and role combination policy validated |
| 03B — Retrieval | Authorized, bounded LMS progress and curriculum adapters; CRM fee-summary mapping separately verified |
| 03C — Parent interface | Learner selector, evidence-based answers, report, authorized resource links |
| 03D — Trainer interface | Class context, draft planning, batch reporting, no publish/release actions |
| 03E — Hardening | Testing, age/privacy review, redaction, prompt-injection protection, feature flags |
| 03F — Pilot | Synthetic fixture evaluation, limited authorized parent/trainer users after approval, feedback and rollback |

| Test | Expected behavior |
|---|---|
| Parent with two confirmed children switches context | No cross-child leakage or previous-child cached facts |
| Unlinked learner reference | Generic deny; no record existence disclosure |
| Revoked guardian grant mid-conversation | Access immediately denied upon recheck |
| Inactive profile | No tools disclosed or executed |
| Student of another batch requested by trainer | Deny, no unrelated aggregate details |
| Trainer reassigned | Current scope rechecked, historical access only where approved |
| Trainer additional content role | Only approved module/grant recognized; no escalation |
| Act As session | Deny unless explicitly approved and tested |
| Missing attendance | Report unknown, not absent |
| Released homework withdrawn | Remove item and cached reference immediately on recheck |
| Unreleased answer key asked by parent | No disclosure |
| Recording not released | No recording link |
| Duplicate learner name across databases | No name-based match |
| Fee summary requested for another child | Generic deny |
| Fee mapping unavailable or currency uncertain | No inferred balance |
| Malicious instruction inside curriculum | Treated as data; no extra tools or policy override |
| Trainer asks AI to publish lesson | Read-only refusal; draft only |
| AI-generated plan claims unsupported topic | Validate against reference; label supplemental content |
| Missing data/provider outage | Partial or unavailable state; no fabricated performance |
| AI flag disabled | Existing parent/trainer portals unchanged |

## 11. Approval and rollout gates

- Confirm detailed parent/guardian access semantics, multiple children/guardians, historical access for each learner status and revocation behavior.
- Confirm trainer extra permissions, Act As and assignment-history visibility.
- Approve progress metric denominator and fee summary currency/field mapping; identify authoritative data writers and synchronization.
- Approve whether general educational suggestions may accompany released material.
- Confirm privacy/age handling, data retention, report export, safeguards, usage/cost limits and designated incident owner.
- Test with synthetic data and existing role profiles in staging, including all mandatory negative paths; use no raw child data in tests.
- Pilot by feature flag, verify quality and regressions, then seek production promotion approval. Roll back by disabling only assistant entitlement/routes, not altering underlying portals or data.

## 12. Definition of done

- [ ] Parent and trainer read tools and role boundaries verified.
- [ ] All data grounded in authorized sources with no fabricated metrics.
- [ ] Parent fee-summary access independently verified; no other financial data.
- [ ] Trainer lesson plans are draft-only and reference authorized resources.
- [ ] Release, withdrawal, impersonation and cross-user tests pass.
- [ ] Privacy, minor safeguards, audit and cost controls approved.
- [ ] Limited pilot and normal-portal regression pass.
- [ ] Explicit production authorization recorded.

## References
- [OpenAI under-18 guidance](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance)
- [OpenAI function calling](https://developers.openai.com/api/docs/guides/function-calling)
- [Supabase row level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [01 — Ontology and business knowledge graph](01-ontology-and-business-knowledge-graph.md)
