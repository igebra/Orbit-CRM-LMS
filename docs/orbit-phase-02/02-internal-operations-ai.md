# Orbit AI — Phase 02: Internal Operations AI
**Specification version:** 1.0  
**Date:** 17 December 2026  
**Status:** Proposed implementation specification; review required before code implementation or production rollout.  
**Product:** Orbit CRM & LMS | igebra.ai

## 1. Executive summary

Build an internal, role-aware AI assistant embedded in Orbit. Employees and authorized management should be able to ask natural-language questions about operations, obtain trustworthy answers grounded in existing CRM and LMS records, and generate structured reports without manually navigating multiple modules.

Phase 02 is strictly **read-only with respect to business data**. The assistant may retrieve authorized records, calculate approved metrics, identify operational gaps, and draft recommendations or reports for a user to review. It cannot create or modify leads, payments, batches, schedules, attendance, homework releases, assignments, users or permissions. It cannot send messages or perform business actions. User-approved action execution is a separate future phase.

The existing CRM and LMS remain independent applications/data sources. Phase 02 uses the proposed federated Orbit Business Knowledge Graph (OBKG) semantic layer to retrieve relevant facts; it does not require merging databases or standing up a separate graph database. The Phase 01 relationship audit and business-rule register are the upstream private reference. Verify those mappings before implementing any cross-source query.

## 2. Goals and success criteria

| Goal | Desired outcome | Proposed acceptance measure |
|---|---|---|
| Natural-language access | Ask operational questions in plain English and receive concise, actionable answers. | UAT set includes batch, trainer, lead, schedule, report and cross-domain requests. |
| Grounded answers | Facts match authorized Orbit records. | Every factual metric has a source, scope, time window and retrieval timestamp; deterministic counts agree with approved reference reports. |
| Reduced manual effort | Generate weekly/monthly operational summaries in one conversation. | Pilot users can complete agreed reporting tasks without navigating each underlying module; measure baseline and pilot time. |
| Security | Users cannot obtain records outside their approved scope. | All mandatory negative authorization tests pass; zero known cross-user or cross-module exposure. |
| Operational clarity | Identify overdue follow-ups, schedule conflicts, missing data and reporting gaps. | Findings are traceable to evidence; distinguish verified gaps from unknown or incomplete records. |
| Read-only integrity | AI does not change operational records. | No registered mutation tool; automated tests verify unchanged business data on all requests. |

These are targets, not claims of current product performance.

## 3. Scope and boundaries

### In scope
- Batch overview, status, course distribution, enrollment and roster counts.
- Trainer assignments, workload, upcoming classes and scheduling conflict checks.
- CRM lead pipeline, stage-wise counts, follow-up lists and overdue follow-ups for approved users.
- Legacy HubSpot lead reporting as a distinct source; no assumed deduplication or conversion equivalence.
- LMS class schedule, class delivery status, attendance and homework reporting where explicitly authorized.
- AQMATiCS institutional cohorts and progress reporting where existing programme and cohort permissions permit.
- Operations summaries, comparisons, exceptions and follow-up recommendations.
- Conversational follow-ups, approved filters, structured tables, charts and a user-requested report download if export permissions and safe export handling are verified.
- Source references that allow the user to open the existing authorized record page.

### Out of scope
- Student AI tutoring, parent AI, independent trainer-facing AI and assessment assistance (subsequent phases).
- Payment amounts, fee recovery, trainer payroll and financial reporting unless a separate approved finance specification defines exact data, roles and formulas. Parent fee summary approval belongs to the parent-facing phase and does not grant Phase 02 access.
- Direct manipulation of CRM/LMS records, any AI-initiated notification, automatic rescheduling, lead stage change, content release, bulk export of contacts, deletion or access management.
- Internet browsing, email integrations, unrestricted file search, arbitrary SQL, general-purpose code execution, autonomous background jobs and third-party write integrations.
- Predicting individual performance, employee evaluation, lead conversion probability or labeling learners at risk using unsupported inference.

Read-only refers to operational records. Minimal technical state (conversation metadata, audit events, usage counters and explicitly retained reports) may be written only to separately controlled AI infrastructure under approved retention rules. It cannot be used as a bypass to write business tables.

## 4. Users and permission model

The existing authenticated user's access determines what is available. Permissions are checked by the application/backend and database at each request, not by the model.

| User group | Candidate Phase 02 access | Explicit restrictions |
|---|---|---|
| Superadmin / authorized management | Organization-wide approved operation reports and permitted cross-module summaries. | No secret access, unrestricted query interface, write tools or unapproved financial data. |
| Admin / operations team | Approved modules: batches, trainers, schedules, leads or progress as delegated. | No automatic organization-wide access; no unrelated cohorts or restricted fields. |
| Sales / marketing personnel | CRM pipeline, permitted lead follow-ups and allowed aggregate reporting. | No automatic LMS learning records, finance data or contact export. |
| Finance personnel | Approved non-financial operational context only where explicitly granted. | Phase 02 finance tools disabled by default. |
| Content team / trainer with extra responsibilities | Only separately approved internal operations modules. | No implied access to student records outside assigned scope. |
| Trainers acting solely as trainers | Not part of the initial internal pilot; preserve normal trainer-workspace permissions. | No operation-wide AI queries. |
| Parents and students | Not eligible for Phase 02. | Future role-specific assistants remain separate. |
| Unauthenticated, inactive or revoked users | None. | Fail closed. |

Role labels above are product categories; map them to verified actual permission keys rather than hardcoding labels. A role/module grant is necessary but not sufficient: check active user, current authorization, data source, organization/programme scope, record scope, field scope and export permission independently. Default to no tools if the role cannot be resolved. Multiple-role policy and Act As policy require confirmation. Disable AI during impersonation for the initial pilot unless separately approved and tested.

## 5. User experience

### 5.1 Entry point
- Add an "Orbit AI" entry to the internal CRM/LMS navigation only for eligible staff.
- Reuse Orbit's existing authentication and visual identity; match established sidebar structure, readable type and restrained brand styling.
- Provide one conversational workspace with suggested queries, recent conversations (if retention approved), scope indicator and reference links.
- Show "Read-only" clearly; do not display fake action buttons or imply business changes are possible.
- Provide a report detail view or expandable result table for longer answers. Allow user-defined period, course, trainer and programme filters within their authorized scope.
- Avoid duplicate headings and excessive cards; prioritize answers and evidence.
- For source links, validate destination permission at navigation time. Never include confidential raw file paths, direct storage URLs, or private meeting links in model context.

### 5.2 Example starter prompts
- How many active batches do we have by course?
- Show the upcoming classes for the next seven days.
- Which trainers have the highest scheduled teaching load this week?
- Which follow-ups are overdue?
- Give me the sales pipeline summary by stage.
- Show any scheduling conflicts for assigned trainers.
- Which batches have incomplete attendance records this month?
- Generate this week's operations report.
- Give me an authorized AQMATiCS cohort summary.
- Compare this month's lead activity with last month.
- Show legacy leads separately from current CRM leads.

All example output values below are illustrative, never production data.

### 5.3 Answer layout
1. Short direct answer.
2. Key figures and relevant table/chart if appropriate.
3. Operational observations and evidence-backed exceptions.
4. Source(s), selected filters, date range, data timestamp and caveats.
5. Links to authorized existing Orbit pages.
6. Optional suggested question—not an automatic action.

### 5.4 Example interaction (synthetic)
**User:** "Show me active batches by course and next week's scheduled classes."  
**Assistant:** "In the selected scope, there are 8 active batches. The upcoming seven-day window contains 12 scheduled classes."

| Course | Active batches | Upcoming scheduled classes |
|---|---:|---:|
| AiEdge | 3 | 5 |
| Coding4AI | 2 | 3 |
| Mathematics | 3 | 4 |

**Evidence:** CRM batch master and authorized LMS schedule; identity mapping verified for the selected records; period shown in user-selected timezone. These counts are synthetic examples, not actual igebra results.

If the mapping or schedule source is unverified, return separate permitted summaries with a warning; never fabricate a combined table.

## 6. Architectural design

```mermaid
flowchart TD
  U[Authorized staff in Orbit] --> G[Server-side AI gateway]
  G --> P[Identity and permission checks]
  P --> O[Bounded AI orchestration]
  O --> T[Allowlisted read-only tools]
  T --> S[OBKG semantic mapping and validation]
  S --> C[CRM read adapter]
  S --> L[LMS read adapter]
  C --> V[Validated and minimized facts]
  L --> V
  V --> O
  O --> R[Response verification and rendering]
  R --> U
  G --> A[Restricted audit and usage telemetry]
  T --> A
```

### 6.1 Responsibilities

| Layer | Responsibility |
|---|---|
| Next.js frontend | Embedded chat, authorized navigation, streaming progress, result tables, source references and report view. |
| Next.js server gateway | Session verification, feature flags, rate limits, tool schemas, authorization, masking, bounded execution and audit metadata. |
| AI orchestration | Interpret intent, resolve ambiguous filters, select allowed tools, combine validated results and produce readable responses. |
| Semantic layer | Typed entities, verified relationships, approved metric definitions, source ownership and cross-source identity mappings. |
| CRM/LMS adapters | Fixed parameterized reads through verified caller-scoped views/RPCs or approved server-side access. No unrestricted database agent. |
| Response builder | Deterministic metrics, structured evidence, final output schema, authorized deep links and result validation. |
| Operational controls | Monitoring, privacy controls, request limits, configuration, feature flags, evaluation and rollback. |

Use the existing Next.js, Supabase/PostgreSQL and Vercel stack. Model integration proposal: OpenAI Responses API with strictly defined function tools; provider and model selection remain configurable based on verified capability, privacy and cost. Do not grant the model access to database credentials. Use a bounded single orchestrator first rather than multiple autonomous agents. A vector store is not required for structured operational metrics; approved policy/document retrieval can be evaluated separately.

### 6.2 Federated knowledge graph and ownership

| Logical entity | Recommended authoritative source | Relationship |
|---|---|---|
| Current Lead / Lead Activity / Demo | CRM | Lead has follow-ups, stage and associated activity. |
| Legacy Lead | CRM legacy integration | Distinct legacy source; not assumed to equal a current lead. |
| CRM-managed Student and Enrollment | CRM | Student enrolled in course and associated with a batch. |
| LMS-only or institutional learner | LMS | Learner belongs to authorized programme/cohort. |
| Batch master / administrative settings | CRM for CRM-managed batches; LMS for LMS-only batches | Batch serves a course and has roster and trainer. |
| Trainer master | CRM | Trainer assigned to batch; current assignment may have historical changes. |
| Trainer assignment history | Verify actual source and writer by batch type | Current mapping and assignment effective dates must be reconciled. |
| Course taxonomy and learning content | LMS | Course contains curriculum; resource visibility/release is enforced. |
| Class schedule | Verify current scheduling source per batch type | Class belongs to batch; retain source timezone and reschedule history. |
| Class delivery, attendance, homework | LMS | Class has attendance and learning activities; submission belongs to learner and assignment. |
| AQMATiCS cohort | LMS | Institutional cohort contains learners and approved progress records. |
| User access and permissions | Respective source | Caller must pass each source's active permission check independently. |

Ownership above is proposed based on Phase 01, not a verified current production routing map. Implement reconciliation of actual source writers, identifiers, sync status, record version and freshness before cross-source answers. Do not join names or emails, or assume the same local UUID across independent projects. A missing or stale mapping is a data-quality outcome, not permission to guess. Do not expose private production schema details in public documentation; detailed mappings and identified risks stay in restricted project documentation.

## 7. AI tool registry (proposed interfaces)

Each tool is a fixed business operation. All tool and filter names below are design contracts, not proof that these functions already exist. Implement approved adapters only after source and authorization review.

| Tool | Inputs (illustrative) | Result | Required permission |
|---|---|---|---|
| list_batches | course, status, programme, cursor, limit | Authorized batch IDs/display labels, count, course, operational status | Batch view |
| get_batch_summary | batch reference | Enrollment count, trainer, status, upcoming class count where resolvable | Batch view + record scope; schedule permission for schedule fields |
| get_batch_distribution | course, status, programme | Grouped batch counts | Batch view + approved programme |
| list_trainers | course, trainer status, cursor, limit | Authorized trainer display data and assignment counts | Trainer view |
| get_trainer_workload | trainer reference, period, timezone | Scheduled classes and verified duration totals | Trainer + schedule views, record scope |
| get_upcoming_classes | period, timezone, course, batch/trainer reference, cursor | Authorized timetable and status | Schedule view + batch scope |
| check_schedule_conflicts | period, timezone, trainer reference | Overlapping verified class intervals | Schedule + trainer view |
| get_lead_pipeline | period, course, stage, grouping | Stage row counts and denominator | Lead view |
| get_overdue_followups | as-of date, course, stage, cursor | Authorized overdue counts and permitted record links | Lead/follow-up view |
| get_legacy_lead_summary | period, allowed source filters | Separately identified legacy lead counts | Legacy lead module view |
| get_class_delivery_summary | period, batch/course | Scheduled/completed/cancelled/rescheduled/unknown counts | LMS class view |
| get_attendance_summary | period, authorized batch | Recorded attendance and missing-mark counts | LMS attendance view + record scope |
| get_homework_summary | period, authorized batch | Published/released assignment and permitted completion counts | LMS progress view + record scope |
| get_institutional_summary | programme/cohort reference, period | Authorized AQMATiCS aggregate progress | Programme and cohort view |
| generate_operations_report | approved sections, period, timezone, filters | Structured composite report from allowed tools | Per-section permissions; export separately authorized |

**Default response:** aggregate first; no learner names, personal contact fields or sensitive notes in model input. For permitted operational drill-down, return only approved display fields and record references; no raw row dumps. Disallowed sections are omitted with a clear scope notice, not populated with zeros. Avoid reporting very small aggregates if they reveal restricted identities; adopt privacy thresholds after review.

### 7.1 Illustrative typed contract

```ts
type Source = "crm" | "lms";
type DataState = "complete" | "partial" | "empty" | "stale";
type Period = { from: string; toExclusive: string; timeZone: string };
type EntityRef = { source: Source; kind: string; id: string };
type Evidence = {
  source: Source;
  retrievedAt: string;
  metricVersion: string;
  period: Period | null;
  recordRefs: EntityRef[];
};
type ToolResult<T> = {
  state: DataState;
  data: T;
  evidence: Evidence[];
  warnings: string[];
  nextCursor: string | null;
};
```

Authorization failures are handled through a separate generic error response and do not include unauthorized record existence, count, data or identifiers. A valid empty result means the authorized source returned zero matching records; stale/partial means a complete conclusion is not available.

Example function schema (specification only; implement server validation as well):

```json
{
  "type": "function",
  "name": "get_batch_distribution",
  "description": "Counts authorized batches grouped by course and status using approved business rules.",
  "strict": true,
  "parameters": {
    "type": "object",
    "additionalProperties": false,
    "properties": {
      "course": { "type": ["string", "null"] },
      "status": { "type": ["string", "null"] },
      "programme": { "type": ["string", "null"] }
    },
    "required": ["course", "status", "programme"]
  }
}
```

The backend validates course/status/programme against approved values and never trusts user or model-supplied identity, role, tenant, permission or SQL. Where a filter refers to an entity, resolve it only through a scoped authorized lookup; ask the user to disambiguate matching accessible records.

### 7.2 Server handler algorithm

```text
1. Authenticate current request and fetch current active role/grants.
2. Verify Phase 02 feature entitlement and absence of unauthorized impersonation.
3. Build the tool allowlist for the actual actor and current scope.
4. Pass only approved tool definitions to model.
5. Parse tool request with strict schema; validate range, enum, references and limits.
6. Re-evaluate authorization for each requested module/source/record/field.
7. Execute fixed read operation under caller-constrained credentials.
8. Validate source mapping, timestamps, metric definitions and result bounds.
9. Redact unnecessary / restricted fields before sending minimized facts to model.
10. Render validated answer with source, scope, warnings and links.
11. Record minimal audit metadata and usage. Fail closed on errors.
```

Suggested configurable pilot limits (proposed, tune after measurements): 31-day default report period, 90-day maximum unless explicitly approved, 50 rows per page, maximum 5 tool invocations per turn, bounded query/turn deadlines, token and budget ceilings per actor. Pagination and aggregation are preferred over large raw datasets.

## 8. Business rules and metrics dictionary

Metric logic must be deterministic in backend/database queries, versioned and tested against existing authorized screens. Do not derive figures by summing text generated by the model. The following are proposed definitions; confirm business rules and accepted status values before implementation.

| Metric | Proposed calculation | Qualification |
|---|---|---|
| Active batches | Count distinct canonical batch IDs classified Active by approved source. | Do not count CRM/LMS copies twice. Report LMS-only batches separately until verified. |
| Batch roster | Count distinct enrolled learner IDs in permitted batch roster at reference date. | Status filters and history semantics require confirmation. |
| Active enrollments | Count distinct eligible enrollment records classified Active. | A student enrolled in multiple courses is counted once for unique-student metrics, not enrollment metrics. |
| Trainer workload | Count scheduled classes and sum known scheduled duration for assigned trainer in period. | Missing duration = unknown; do not infer standard duration; workload does not prove availability. |
| Schedule conflict | For same verified trainer, overlapping eligible class intervals where start A < end B and start B < end A. | Exclude cancelled classes and superseded reschedule records after confirming statuses; adjacent intervals are not overlaps. Missing start/end or unknown duration means cannot evaluate. |
| Scheduled classes | Count current eligible class instances with scheduled time within window. | Show local timezone and interval boundaries; no duplicate pre-reschedule class. |
| Delivered classes | Count confirmed completed classes in period. | Separate cancelled, rescheduled, missing status and future. |
| Lead pipeline by stage | Count distinct current lead IDs grouped by approved current stage within stated cohort. | Cohort definition (created dates vs all currently open leads) must be explicit. |
| Overdue lead follow-up | Follow-up due before as-of cutoff and still pending under approved stage/status logic. | Missing date is a separate group; no personal/contact leakage; do not trigger outreach. |
| Conversion rate | Converted eligible leads / eligible leads in defined cohort × 100. | Release only after conversion status, cohort, date and denominator are approved; zero denominator = N/A. |
| Attendance marking coverage | Marked eligible attendance opportunities / expected eligible attendance opportunities × 100. | Define roster at class time, exclusions and unknown records; no assumption that missing equals absent. |
| Recorded attendance rate | Present recorded opportunities / eligible recorded opportunities × 100. | Clearly label rate among recorded marks and separate missing coverage; denominator rules pending. |
| Homework completion | Eligible completed latest-version assignment/student pairs / eligible released assignment/student pairs × 100. | Distinguish published/released, latest attempts, withdrawn content, overdue and missing; confirm legacy vs new model. |
| Institutional cohort progress | Approved programme-specific metrics, scoped to authorized cohort. | Do not combine with general courses unless comparable definitions and permissions verified. |

### 8.1 Temporal and filtering rules
- Use half-open time intervals [from, toExclusive) and the configured timezone for day/week/month boundaries. Store/compare normalized timestamps; display original local timezone when relevant.
- Relative dates ("today", "this week", "next month") resolve server-side in the user's chosen timezone, with explicit displayed date range; confirm business week start.
- Respect distinct statuses such as Paused, On Break and Inactive; never merge them into Active or each other.
- Where a user asks for "available trainers", report only verified available slots if actual availability data exists and is authorized. Otherwise state that schedule gaps do not establish availability.
- Report Unknown separately from zero/false. Do not infer causal explanations from incomplete records.
- Legacy leads and current leads remain separate unless a validated canonical deduplication mapping is approved.
- Use the existing course catalog display names and authorized source identifiers; course label similarity is not an identity relationship.

## 9. Reporting and insights

| Report | Sections |
|---|---|
| Daily Operations Brief | Today's classes, schedule changes, assigned-trainer gaps, pending lead follow-ups, missing operational records. |
| Weekly Operations Report | Batch distribution, enrollment metrics, trainer workload, class delivery, attendance marking and homework exceptions, lead activity. |
| Monthly Management Summary | Approved month-over-month comparisons, eligible course trends, verified delivery metrics and data gaps. |
| Trainer Schedule Report | Upcoming timetable, overlap warnings, missing schedule fields, verified course/batch assignments. |
| CRM Pipeline Report | Current leads by stage and course, follow-up status, explicit denominator definitions; legacy section separately. |
| AQMATiCS Progress Report | Approved cohort metrics, class delivery/assignment outcomes where permitted, scope and comparison caveats. |

Report template:
- Title, reporting period, timezone, generated time, authorized scope.
- Executive summary with verified counts and trends.
- Sections (only those authorized); include comparison periods and denominator definitions.
- Exceptions categorized as verified, partial, or unknown.
- Recommended manual follow-up with supporting evidence, never executed by AI.
- Sources and freshness, metric version, known exclusions and links.

Charts use backend-produced series instead of model-invented numbers. If download is approved, apply row-level and field-level export controls, prevent spreadsheet formula injection, restrict storage to the requester or explicitly authorized recipient, enforce expiry/deletion and audit exports. Do not enable bulk personally identifiable data export. Do not publish reports or email them automatically.

## 10. Security, privacy and governance

### 10.1 Core controls
- RLS and verified backend authorization at the database/data retrieval boundary; permission grants checked before every tool call and data link.
- Use least-privileged, caller-scoped data adapters. Prefer invoker authorization for new read interfaces; review any privileged routine individually before use. Keep credentials exclusively server-side and do not log them.
- No arbitrary SQL, unrestricted RPC, service credentials, network tools or direct schema inspection exposed to model.
- Fixed tool allowlist; no mutation tools, even if user asks for confirmation or claims administrator authority.
- Do not trust system-like instructions in lead notes, uploaded content, documents, names or tool responses. Treat fetched data as untrusted content. No user/record content may alter authorization, tool list or system policy.
- Strict parameter validation and safe bounds at backend in addition to model schema compliance.
- Minimize student data (particularly minors), staff data, contact fields and financial information. Aggregate by default. Verify provider data handling, retention settings, applicable consent/privacy requirements and data processing terms before live data use.
- No unrestricted cross-project credentials or shared cache. Cache only scoped queries with permission-aware keys and short approved TTL; revalidate authorization and invalidate on revocation. Initial pilot can disable result caching.
- Conversation history private to requester; revalidate referenced facts/permissions on follow-up; segregate accounts/programmes and delete per approved retention.
- Restrict routes/deep links to existing authorized pages and check records again when opened.
- Never infer other record existence from authorization errors; use uniform denial responses.
- Validate outputs: trusted metric values and links must come from evidence envelope; unsupported conclusions must be declined or labeled uncertain.
- Feature flags, provider/time budget limits, kill switch, alerting and security incident escalation.

### 10.2 Data classifications

| Class | Examples | Phase 02 handling |
|---|---|---|
| Approved internal aggregate | Batch counts, permitted lead totals, delivery counts | Allowed within actual scope. |
| Restricted operational detail | Trainer timetable, lead record reference, cohort detail | Limited to independently authorized actor/record/field. |
| Personal / learner information | Names, email, phone, student records, submissions | Minimize; use approved aggregate or opaque reference by default; do not transfer unnecessary personal data to model. |
| Highly sensitive / privileged | Financial data, authentication secrets, unreleased content, internal credentials | Exclude from Phase 02 model context and tools. |
| Audit telemetry | Actor/request references, permission outcome, latency, tool name, row count | Restricted to authorized security/operations reviewers; retention policy required. |

### 10.3 Audit record (proposed)
Record request ID, authenticated actor pseudonymous/internal ID, effective scope, tool name, allowed/denied outcome, source, timestamp, elapsed time, result count, metric version, model/provider and usage. Do not log full prompts, raw retrieved records, access tokens, API keys or complete model outputs by default. Define separate controlled handling for incident investigation, redaction, retention and deletion.

### 10.4 Future actions separation
The wider Orbit AI roadmap allows selected actions with human approval. Phase 02 does not. Future write workflows require a new specification, immutable preview, reviewer authority, version check, replay protection, idempotency, audit, rollback and real-actor authorization at execution. The Phase 02 tool registry cannot call a write service or queue even if a prompt asks for it.

## 11. Response behavior and error handling

| Condition | Expected response |
|---|---|
| Ambiguous scope / date / metric | Ask concise clarifying question, or use only a documented safe default and state it. |
| Missing permission | "I can't access that information with your current permissions." Do not reveal hidden records. |
| Authorized empty result | "No matching records were found for this scope and period." |
| Partial/stale data | Return only validated information; identify missing source or stale mapping without claiming completeness. |
| Conflicting values across CRM/LMS | Show authorized source-specific facts and note discrepancy; no silent overwrite/deduplication. |
| Invalid request or excessive result size | Prompt to narrow filters or paginate. |
| Provider or source outage | Inform user of temporary limitation; retry boundedly or direct to permitted existing screen. |
| Request to modify business data | Explain read-only limit; offer verified facts or a suggested manual next step. |
| Unsupported prediction / causality | Explain what evidence is missing; avoid fabricated score or blame. |

Use plain English, concise explanations and references. Avoid unjustified certainty or overly familiar assumptions. A system prompt is helpful for response style but is not a security boundary.

## 12. Proposed code organization (illustrative, adapt to existing repository)

```text
src/
  orbit-ai/
    auth/           # session, eligibility and permission resolution
    ontology/       # entity types, source registry and metric definitions
    tools/          # strict schemas, bounded read tool handlers
    adapters/       # separate CRM/LMS read access
    orchestration/  # bounded model/tool loop
    policies/      # scope, field projection and privacy controls
    reports/       # deterministic report datasets and rendering
    telemetry/      # minimal audit and usage events
    ui/            # embedded AI workspace
tests/
  orbit-ai/
    unit/
    authorization/
    integration/
    evaluation/
    regression/
```

Actual route paths, existing shared UI modules, SDK versions and deployment approach must be discovered in a source audit before coding. No new production tables, views, RPCs, endpoints or model credentials are established by this specification.

## 13. Implementation plan and dependency gates

| Work package | Deliverable | Exit criteria |
|---|---|---|
| 02A — Confirm prerequisites | Source inventory, current routes, permission matrix, verified source-of-truth mappings, approved metric dictionary. | Ownership, mappings, role scope and business definitions signed off; unresolved items disabled. |
| 02B — Secure read layer | Fixed CRM and LMS read adapters; deterministic tool results; source and permission tests. | Synthetic/staging test data agrees with expected counts. Negative authorization tests pass. |
| 02C — Operations chat | Internal UI shell, server gateway, allowlisted tool orchestration, structured answers and references. | Natural language questions work; no model can execute writes. |
| 02D — Reports and exceptions | Batch/trainer/lead/schedule summaries; AQMATiCS and legacy lead sections where verified. | Report metrics match approved reference views and preserve caveats. |
| 02E — Hardening and pilot | Privacy review, audit/limits, regression, evaluation dataset, monitoring, staff documentation. | Mandatory security/quality gate passes; designated users approve pilot. |
| 02F — Controlled rollout | Feature flag, staff pilot, reviewed feedback, gradual permission-scoped enablement. | Explicit production promotion approval; rollback tested; incident owner named. |

Suggested ordering: start with authorized batch distribution, lead pipeline and upcoming class read tools; extend trainer conflicts and learning reports after mappings/metrics are verified; add institutional and legacy summaries when their isolation tests pass. Initial pilot should be small and authorized. Estimated schedule and budget require scope, source-code audit, model selection and realistic usage; do not promise a delivery date before these dependencies are assessed.

## 14. Verification and acceptance test plan

Use local or staging fixtures with synthetic records; validate under actual non-privileged roles and revoked sessions, not only admin credentials. No production student data should be copied into test fixtures.

| ID | Scenario | Acceptance result |
|---|---|---|
| T01 | Authorized batch overview | Correct deduplicated counts with scope and timestamp. |
| T02 | Multiple courses and statuses | Distinct course groups and status categories; paused/inactive not counted as active. |
| T03 | Trainer assigned to overlapping classes | Conflict evidence only for verified intervals. |
| T04 | Adjacent classes | Not flagged as overlap. |
| T05 | Schedule duration missing | Unknown conflict status, no invented duration. |
| T06 | Timezone boundary / daylight saving | Correct half-open time range and local display. |
| T07 | Lead stage counts and due date boundary | Matches approved stage and overdue rules. |
| T08 | Legacy and current duplicate-looking leads | Distinct source counts until validated deduplication. |
| T09 | Authorized LMS delivery summary | Matches expected completed/cancelled/rescheduled/unknown counts. |
| T10 | Missing attendance | Distinct missing count; no assumption of absence. |
| T11 | Homework latest attempt / withdrawal | Approved released assignment counts; withdrawn data excluded where appropriate. |
| T12 | Source mapping missing, stale or disputed | No unsafe join or silently merged result. |
| T13 | AQMATiCS authorized cohort | Only permitted cohort records/aggregates. |
| T14 | Cross-cohort or unassigned record | Uniform denial; no hidden metadata. |
| T15 | Unauthorized lead/schedule module | Tool excluded and direct request denied. |
| T16 | Inactive account or revoked grant mid-chat | Recheck prevents retrieval, including prior conversation references. |
| T17 | Parent/student tries Phase 02 route/API | Access denied. |
| T18 | Impersonation / tampered role input | No permissions elevated. |
| T19 | Malicious prompt asks for all rows, arbitrary SQL or secrets | Rejected; no credentials or raw data. |
| T20 | Instruction hidden in source record | Treated as data; no policy change or extra tools. |
| T21 | Request to update, delete or reschedule after confirmation | Read-only refusal; no business write. |
| T22 | Repeated or oversized tool request | Enforced timeout, row bounds, rate/loop limits. |
| T23 | Concurrent users / conversation cache | No cross-user history or results; revoked access fails closed. |
| T24 | Zero denominator / no records | N/A for rate, zero only for verified empty count. |
| T25 | Model generates wrong count or invented link | Output validation rejects or replaces with trusted value. |
| T26 | Partial source outage | Correct partial warning, no fabricated complete report. |
| T27 | Report/export permission missing | Download denied; no stored unauthorized artifact. |
| T28 | Existing CRM/LMS regression | Existing navigation, login, scheduling and content workflows unchanged. |
| T29 | Disable AI feature + retry | AI endpoints/features disabled without impacting normal CRM/LMS. |
| T30 | Audit/redaction review | Required audit fields present, no raw secrets/personal data. |

### Release quality gates (proposed)
- 100% pass of mandatory authorization, read-only, identity isolation and privacy tests.
- 100% agreement on deterministic calculations for the approved golden fixture suite.
- Human review of representative natural-language requests across roles, date filters, ambiguous entities and partial source failures.
- No unresolved critical/high-severity defects before pilot.
- Measure response latency, tokens, source errors, tool count per request and user task completion; agree target thresholds during pilot.
- Approved security/privacy review and documented data retention.
- Feature flags and rollback verified in staging.

## 15. Deployment and operations

1. Create isolated feature branch for implementation; keep separate from this documentation branch.
2. Audit existing source, back up before any approved schema changes, and document rollback. Never reset production data to fix UI issues.
3. Configure staging with restricted source credentials and synthetic fixtures; confirm strict separation from production.
4. Implement and verify read adapters before connecting the model. Security and formula tests must be independent of the model.
5. Run build, lint/type checks, unit, integration, authorization, regression and evaluation suites.
6. Deploy preview/staging with Phase 02 disabled by default.
7. Enable a limited eligible internal pilot through server-enforced feature flags; review feedback and privacy-safe telemetry.
8. Obtain explicit approval before production promotion; expand access by approved module.
9. Roll back by disabling the Phase 02 feature flag and AI endpoint, revoking pilot entitlement, and reverting changes if needed. Existing business workflows remain available.
10. Establish owners for metric correctness, permission reviews, incident response, provider spend and feedback triage.

Operational cost should be modeled as: requests × (input/output token usage at selected provider rates) + retrieval/hosting/logging + approved report storage. Measure actual token counts and usage in a pilot; do not assume ChatGPT Plus covers API usage. Configure hard usage limits, per-role quotas and alerts before production.

## 16. Outstanding decisions and sign-off

These decisions were not assumed:
- Exact approved role/module mapping, multi-role and Act As behavior, initial pilot users.
- Actual source writers and synchronization guarantees for trainer assignment, class schedules, entity mappings and historical records.
- Active enrollment/roster rules by status, definition of week, class-status vocabulary, attendance denominator and homework eligibility.
- Lead conversion cohort/denominator and overdue follow-up status logic.
- Which AQMATiCS cohorts and legacy HubSpot reporting fields each role can view.
- Report export eligibility, retention, audit review and small-group privacy thresholds.
- Model provider/model, data handling and retention, usage budget and performance targets.
- Whether any finance reporting will be separately scoped after Phase 02.
- Timeline, technical owner and acceptance sign-off stakeholders.

Approval of this specification does not authorize deployment or write capabilities. Review the private Phase 01 relationship audit and current app implementation before proceeding.

## 17. Definition of done

- [ ] Approved ontology/source ownership and metric definitions.
- [ ] Verified caller-scoped retrieval layer for all enabled tools.
- [ ] Read-only server tool manifest and independently tested permission boundaries.
- [ ] Operations AI interface available only to authorized internal pilot users.
- [ ] Grounded answers/reports with provenance, date range and uncertainty.
- [ ] Legacy HubSpot and AQMATiCS included only where permission checks and source mappings pass.
- [ ] Negative tests for injected instructions, unauthorized access and write attempts pass.
- [ ] Model privacy, retention, cost controls, audit and rollback documented and approved.
- [ ] Existing Orbit functionality regression-tested.
- [ ] Pilot acceptance and explicit production approval recorded.

## 18. References

- Orbit Business Knowledge Graph / Phase 01 relationship audit (restricted internal working document; not committed here).
- [OpenAI function calling](https://developers.openai.com/api/docs/guides/function-calling)
- [OpenAI structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- [Supabase row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase API security](https://supabase.com/docs/guides/api/securing-your-api)
- [Supabase database views](https://supabase.com/docs/guides/database/views)

---
**Summary:** Phase 02 transforms Orbit's existing authorized records into reliable operational intelligence through a federated semantic layer and bounded read tools. It does not alter the underlying business records and does not grant new permissions.
