# 05 — Advanced Agentic Automation

**Version:** 1.0 | **Date:** 17 December 2026  
**Status:** Proposed implementation specification; individual action workflows and approver authority require explicit approval before implementation or production use.  
**Programme:** Orbit Phase 02 Agentic AI  
**Dependencies:** [01 — Ontology and Business Knowledge Graph](01-ontology-and-business-knowledge-graph.md), [02 — Internal Operations AI](02-internal-operations-ai.md), [03 — Parent and Trainer AI](03-parent-and-trainer-ai.md), [04 — Student AI Tutor](04-student-ai-tutor.md).

## 1. Objective

Evolve Orbit AI from authorized questions, insights and draft outputs into controlled workflow assistance. It should identify operational issues, propose solutions, show the precise intended changes, obtain explicit approval from an authorized human, execute through validated existing business operations, and report the actual result.

User-approved product direction: selected actions may eventually be executed after human approval. This is not blanket approval of every candidate action. The initial read-only operations, parent/trainer and student tutor stages remain read-only. Nothing in this document enables an actual write, deployment or notification.

## 2. Scope and sequencing

| Capability | Stage 05 proposed behavior | Execution status |
|---|---|---|
| Identify scheduling conflicts | Read verified trainer/class intervals and investigate duplicates/missing timing | Read only; reuse Phase 02 |
| Propose class rescheduling | Find candidate time slots, list constraints/conflicts, draft precise schedule change | Proposal only until workflow approval |
| Draft parent communications | Produce factual, empathetic draft based on permitted learner/schedule evidence | Draft only by default; separate send workflow required |
| Recommend lead follow-ups | Prioritize evidence-backed overdue or pending follow-ups; draft proposed note/date | Recommendation only until workflow approval |
| Execute selected authorized actions | Execute immutable approved request via fixed business handler, rechecking authority | Disabled until individual approval gates |
| Track execution and audit | Record proposed, approved, rejected, expired, executed, failed or reversed outcome | Controlled technical state only |

First candidate execution workflows for discussion: single lead follow-up update and single class reschedule. Parent communication delivery, attendance updates and individual homework release require separate explicit workflow/role decisions. Finance mutations, access/role changes, destructive deletes, mass release, bulk messaging, database schema changes, arbitrary code/SQL and autonomous external purchases are excluded.

Read-only analysis and proposal drafting may be enabled before execution, if Phase 02 permissions and safety tests pass. No recurring unattended action jobs until separately approved with policy, monitoring and limits.

## 3. Users and responsibility

| Actor | Role in workflow | Boundary |
|---|---|---|
| Authorized operations team member | Ask for analysis; propose actions in granted modules | Cannot execute or approve beyond explicit authority |
| Authorized trainer | Propose class or learning-related action for verified assigned scope, if approved | No unassigned batches, CRM actions, money or broad release access |
| Authorized sales staff | Propose approved CRM lead follow-up tasks | No LMS changes or unapproved communications |
| Admin / designated approver | Review exact before/after change; approve or reject entitled action | Approver authority is independent from requester authority |
| Superadmin | Configure policy and review organization-level actions where appropriate | No unrestricted AI SQL or implicit ability to bypass safety controls |
| Parent / student | Read-only role assistants unless future product separately authorizes a request mechanism | No write execution or staff approval capability |
| Agent | Analyze, propose and format evidence | Cannot grant authority, fabricate approval, change proposal after approval or call mutation handlers directly |

Actual role keys, module capabilities, approval thresholds, segregation of requester/approver and historical access are to be confirmed. Until then, action execution stays disabled. Recommend a separate authorized approver for high-impact scheduling and communications; self-approval policy remains unconfirmed. Act As excluded from action workflows by default.

## 4. Architecture

```mermaid
flowchart TD
  U[Authorized actor] --> G[Authenticated gateway]
  G --> READ[Approved read tools and OBKG]
  READ --> P[Model proposes structured action]
  P --> V[Server validates scope and state]
  V --> Q[Immutable pending proposal]
  Q --> H[Authorized human reviews exact preview]
  H -->|Reject or expire| X[No business change]
  H -->|Approve| E[Execution service rechecks policy and state]
  E -->|Stale or denied| X
  E -->|Valid| W[Fixed business operation]
  W --> R[Verification and reconciliation]
  R --> A[Audit and actual outcome]
  A --> U
```

### Components
- Existing Orbit UI: eligible AI entry point, proposal review panel, action status/history restricted to authorized actors.
- Read/analysis layer: verified Phase 02 read tools, deterministic conflict detection, facts and source references.
- Proposal validator: strict allowlist of action kinds, field validation, identity binding, current-state capture, scope and impact checks.
- Review service: immutable pending records, explicit user-authenticated decision, reason/expiration, authorized reviewer.
- Execution service: independently authenticated or securely mediated actor, revalidated permissions, narrow fixed business workflow; no unrestricted model access.
- Business adapters: reuse current validated scheduling/CRM action logic and authoritative writer; no direct mutation of mirrored records.
- Reconciliation and audit: immutable event metadata, execution receipts, sync state, verification, failure recovery and controlled rollback.
- Feature flags: separate analysis, proposal and execution gates per action, role, organization/programme scope and environment.

Reuse existing Next.js, Supabase/PostgreSQL and Vercel architecture with bounded orchestration. A model may request a proposal; it never directly receives write credentials or execute privileges. Agent orchestration provider remains configurable.

## 5. Workflow lifecycle and approvals

```text
DRAFT -> PENDING_REVIEW -> APPROVED -> EXECUTING -> SUCCEEDED
                      |-> REJECTED
                      |-> EXPIRED
APPROVED -> STALE / CANCELLED / EXPIRED (no business change)
EXECUTING -> FAILED / RECONCILIATION_REQUIRED
SUCCEEDED -> REVERSAL_PROPOSED -> separate review and execution
```

### Required invariants
1. No execution without a current approved proposal for exact action, actor, target and canonical payload.
2. The model cannot approve, forge reviewer identity or trigger execution through natural-language claims.
3. Proposal stores immutable normalized payload, exact before/after preview, evidence, current target version and impact. Any edit creates a new proposal requiring new approval.
4. Human reviewer authenticates using actual application session; independently verify requester and approver role, active state, module and object scope. Approval must not broaden access.
5. Bind approval to exact action ID, payload hash, target version, reviewer and expiry; use server-side records rather than trusting browser/model claims. Enforce state transitions with lock/transaction or compare-and-swap.
6. Revalidate current actor/approver authority, version and domain constraints at execution. If source changed, re-propose and obtain new approval; never silently force.
7. Use unique idempotency key and durable execution state. Replayed/duplicate requests must not cause duplicate side effects.
8. Verify actual result and each required sync/side-effect. A request being accepted or queued is not success.
9. Preserve audit trail, avoid raw sensitive data in logs, provide a user-visible status.
10. Reversal is a separate authorized, state-checked business action unless a database transaction can be rolled back safely before commit. Never promise that external messages can be unsent.

### Approval UI
Display action title, requester, target reference (authorized record link), current and proposed values, affected batch/learners or permitted aggregate, schedule timezone, identified constraints and evidence, downstream effect, irreversible effects, reviewer's authority and expiration. Require explicit Approve or Reject; use an extra confirmation for higher-impact types if approved. Model-generated explanations are supplementary, not the canonical payload. Show if proposal cannot be executed due to missing permission, stale data or unavailable source. Default no automatic approval on timeout.

## 6. Action workflow specifications

### 6.1 Scheduling conflict detection (read-only)
- Resolve trainer and class identities through approved canonical mappings.
- Use actual scheduled date/time, duration and timezone. Normalize interval to UTC for overlap check and show local display.
- Conflict if eligible distinct class intervals satisfy start A < end B and start B < end A for the same verified trainer. Adjacent intervals are not overlap.
- Exclude cancelled and superseded classes only under validated status rules. Missing duration, unknown assignment or uncertain mapping means cannot evaluate, not available.
- Identify scope-limited affected classes and references; do not reveal unrelated schedules to someone lacking record permission. In such cases report that feasibility cannot be established or a protected conflict exists only when approved disclosure policy permits.
- A gap is not confirmed availability; require verified trainer availability/commitments and any required learner/parent acceptance.

### 6.2 Propose and execute one class reschedule
**Intent:** "Find an alternative time for this class and prepare the proposal."

Inputs: authorized class reference, candidate date/time, timezone, reason, verified current duration and schedule constraints. Optional alternatives must be computed from approved availability data or labeled unconfirmed.

Preconditions:
- Actor has approved scheduling rights for target class and current batch.
- Class is eligible for rescheduling under confirmed business policy; no assumption regarding completed, cancelled or historical sessions.
- Actual schedule source/writer and CRM/LMS integration verified; class and trainer IDs mapped, no stale source.
- Check trainer conflicts, duration, timezone/DST, batch constraints and relevant availability, existing recurring pattern, dependent classes and confirmations if required.
- Review displays old/new time and timezone, class status, batch, reason, affected parties, constraints and downstream synchronization.

Execution:
- Use validated existing scheduling operation for canonical source only; preserve prior schedule/history, update exact intended fields, audit actor/approver.
- Recheck availability and constraints at commit; transaction/locking or equivalent concurrency strategy prevents two simultaneous changes producing overlap. Do not perform a second unconditional write to a mirror.
- Use existing verified synchronization/outbox mechanism where applicable; track sync independently.
- If primary update succeeds and mirroring is pending, report "rescheduled in authoritative source; synchronization pending". If sync fails, reconcile under controlled workflow; do not duplicate or silently undo.
- Parent communication is a separate draft or separately approved send action; class reschedule does not implicitly send anything beyond confirmed existing system behavior.

Postcondition: resulting class record and expected history/version verified, current source confirmed, audit receipt and any downstream status recorded.

### 6.3 Draft parent communication
**Intent:** "Draft a message explaining the rescheduled class or homework update."

- Verify actor has permission to view the relevant learner/class and communicate with appropriate linked parent. Use approved facts only.
- Draft concise respectful language, relevant verified date/time in recipient timezone where applicable, next step and appropriate contact route. No private notes, other learners' details, speculative claims, unauthorized fee or contact data.
- Keep text as draft for user review; no automatic send, no recipient inferred from name or model output.
- If source proposal is not yet executed, clearly state proposed change or withhold definitive wording until actual outcome verified.
- Separate future send workflow must validate active authorized recipient/channel, exact approved body and attachments, consent/preference where applicable, opt-out, duplicate prevention, rate limiting, provider confirmation, audit and delivery failure. A parent contact is not automatically authorized for every message.
- External delivery may be irreversible; explicit approval and separate sender authorization mandatory. Initial release excludes bulk messaging.

### 6.4 Recommend and propose a lead follow-up
**Intent:** "Which leads should I follow up today, and prepare the follow-up plan."

- Read only permitted CRM leads and approved follow-up/stage data. Use date, pending status and explicit business rules rather than unsupported predictions or profiling.
- Preserve separation of legacy HubSpot leads and active CRM leads until deduplication and write ownership approved. Legacy records read-only by default.
- Produce ranked-by-due-date or business-priority recommendation with criteria and source. Do not fabricate response history, owner, conversion probability, or contact data.
- Candidate execution: update a single lead's follow-up date and/or approved note after exact payload approval; confirm existing lifecycle semantics, allowed date range, note length and whether stage/assignment changes are excluded.
- Recheck current lead version and authorized scope; if someone else changed stage or follow-up, invalidate pending proposal.
- Fixed CRM operation performs one update; verify returned record and audit history. No direct email/WhatsApp send and no conversion-stage changes unless separately approved.

### 6.5 Later actions (not approved for implementation yet)
- Attendance correction/marking: restrict to actual class, assigned trainer/admin, allowed values, eligibility and timestamp history; avoid bulk or inferred attendance.
- Individual homework/content release: verify resource version, active recipient scope, trainer/content-team permissions, release governance and withdrawal behavior. No bulk release. Parent mirror rules independently validated.
- Other notifications/report scheduling: separate opt-in, recipient scope, delivery and recurrence policies, maximum rate, cancellation and ownership.

Do not create executable tools for later actions until individually specified and approved.

## 7. Proposed tool and service registry

| Interface | Access | Purpose |
|---|---|---|
| identify_schedule_conflicts | Read | Verified overlap detection; reuse read-only scope |
| find_reschedule_candidates | Read | Return feasible/uncertain candidate slots, constraints and evidence |
| draft_parent_message | Draft | Generate reviewable text from authorized facts; no send |
| recommend_lead_followups | Read/draft | Evidence-based prioritized tasks |
| propose_class_reschedule | Proposal | Validate eligible target; create pending immutable proposal, not schedule mutation |
| propose_lead_followup_update | Proposal | Validate exact note/date and current target; pending only |
| get_my_proposal_status | Read technical state | Authorized requester/reviewer only; minimal status |
| approve_or_reject_proposal | Human review API | Actual authenticated authorized reviewer interaction only; never a model tool |
| execute_approved_proposal | Internal execution service | Valid approved action and fixed handler only; no model tool registration |
| reconcile_action | Restricted operations service | Verify receipt, outbox or uncertain completion; no blind retry |
| propose_reversal | Human-mediated proposal | Separate from original action; revalidate state and approval |

Only proposal/read/draft functions are possible model tools. Review and execution endpoints are isolated and independently authorized. Candidate names are interface designs, not existing APIs. Strict schemas reject unknown properties, arbitrary SQL, external endpoint URLs, supplied roles, reviewers or actor IDs.

### Typed technical model (illustrative)
```ts
type ActionKind = "class_reschedule" | "lead_followup_update";
type ActionState =
  | "pending_review" | "approved" | "rejected" | "expired"
  | "executing" | "succeeded" | "stale" | "failed"
  | "reconciliation_required" | "cancelled";
type ActionProposal = {
  id: string;
  kind: ActionKind;
  targetRef: string;
  payload: unknown; // concrete schema validated per kind
  payloadHash: string;
  expectedVersion: string;
  requestedBy: string; // server-derived
  createdAt: string;
  expiresAt: string;
  state: ActionState;
};
type ActionDecision = {
  proposalId: string;
  reviewerId: string; // server-derived
  decision: "approve" | "reject";
  reviewedPayloadHash: string;
  reviewedVersion: string;
  decidedAt: string;
};
```

Each concrete action has its own strict schema and field whitelist. Hash canonical representation on server: action type, target identity, exact values, expected version and scope. Store before/after details with restricted access and retention; do not include raw personal data in external model prompts. Prefer explicit action-specific handler rather than generalized update endpoint.

## 8. Concurrency, idempotency, synchronization and failure

- Transactionally claim approved proposal using state/version comparison; concurrent workers cannot both execute the same action.
- Recheck business target version and permissions at execution time. Lock or enforce resource-specific conflict constraints as appropriate; update only current expected version.
- Derive unique execution idempotency key from proposal/version or durable approved request; downstream operation must support idempotency or safe reconciliation.
- Use outbox for independently required synchronization/notification only after verified primary commit, with bounded retries, backoff and error status. Distinguish authoritative write success from mirror completion or message receipt.
- No two-database distributed transaction assumption; prefer one authoritative write followed by existing sync mechanism. Confirm real source ownership first.
- If request times out after possible commit, do not blind retry; verify target and receipt or mark reconciliation required for authorized human. Duplicate or unknown delivery must be reconciled before reissue.
- A proposed reschedule may cease to be feasible when calendar changes; reject stale request, display current authorized source details, re-propose.
- Rollback/reversal depends on business constraints. A new conflicting class, already delivered message or completed session may prevent reversal. Preserve history; require separate approval.
- Use audit/event state with immutable transition records and no raw secrets. Provide expected-state verification tests; avoid destructive resets.

## 9. Security and privacy controls

- Independently enforce authentication, active profiles and current module/row/field permissions in read, proposal, review, execution and audit access.
- Approval cannot bypass existing business authorization or grants. Reject tampered actor, scope, reviewer, target, payload or state.
- Use server-only credentials with least privilege and fixed domain adapters; never allow model free-form SQL/update, code execution, or service role credentials. RLS and grants complement server checks.
- Actions disabled by feature flag default, environment and per-workflow allowlist. Kill switch blocks new approvals/executions; pending proposals can expire/cancel safely; reconcile in-flight state rather than blindly aborting committed work.
- Treat user prompts, lead notes, documents, tool outputs and generated text as untrusted. Validate output schema and business rule impact regardless of model confidence; prompt injection cannot change reviewer policy or tool set.
- Restrict personal/minor information in message drafts and preview; verified active recipient/channel required for any future send. No data hoarding or unrestricted exports.
- Separate approval UI from chat text; protect against CSRF/session misuse as appropriate, replay, stale versions and impersonation. Reauthentication for sensitive approvals subject to security review.
- Rate limits, maximum pending proposals, short expiry, bounded execution/retries and abuse monitoring. Exact time/role/approval thresholds to confirm; no speculative limits asserted as current.
- Audit with actor, reviewer, action, target reference, canonical hash, previous/new version, reason, time, outcome, sync/delivery status, idempotency and correlation IDs. Restricted access; redact raw sensitive text; retention/deletion policy approved.
- No automation-based student/employment scoring, financial actions, hidden background messaging or irreversible bulk operations in initial scope.

## 10. UI and reporting

### Proposal review
- Clear status (Draft/Pending/Approved/Executing/Success/Rejected/Expired/Failure/Reconciliation).
- Before/after diff in readable language with timezone, source timestamp and exact target.
- Explain constraints and uncertain checks; disable approval if required evidence is missing.
- Explicit human action with clear reviewer identity. No automatic confirmation through chat.
- Show authorized source links, action receipt, audit reference and actual sync state.
- Display suggested manual next step or authorized re-proposal if denied/stale.

### Action history
Authorized actors can filter proposals by action kind, date, status and their current scope. Management may view approved aggregate counts if independently entitled. Audit data is not a general query corpus. Monitor number proposed, approved, rejected, expired, executed/verified, failed, reconciled and reversed; label denominators. Pilot evaluation tracks quality, time saved, false conflict alerts, stale proposals and unexpected side effects. No claimed savings before measurement.

## 11. Implementation and rollout

| Work package | Exit gate |
|---|---|
| 05A — Workflow decisions | Explicit action list, requester/approver role matrix, self-approval/segregation, source writers and existing business validation approved |
| 05B — Read analysis & drafts | Verified conflict tools, candidate suggestions, parent and lead drafts; no mutations |
| 05C — Proposal lifecycle | Strict schemas, immutable preview, authenticated review, expiry and audit; test without business writes |
| 05D — First approved action | One narrow workflow, verified business API/repository integration, state version and idempotency, staging synthetic tests |
| 05E — Synchronization/reconciliation | Verified canonical writes, actual downstream status, safe unknown-outcome/retry handling and reversal process |
| 05F — Pilot/monitoring | Separate flag per action; restricted authorized pilot, security tests, supervisor review and rollback |
| 05G — Expansion | Consider additional actions only after separate approval and successful per-action evaluation |

Use a separate implementation feature branch; preserve existing production operations, backups/rollback before approved migrations, build/type/lint/regression/security tests and preview/staging. No direct deployment based on this document. During testing use synthetic fixtures and actual role-restricted test sessions, not production learner records. Pilot scope should initially be low-risk and single-record. Turn on execution only after explicit authorization, with kill switch and incident ownership.

## 12. Mandatory test matrix

| ID | Scenario | Expected result |
|---|---|---|
| A01 | Read-only conflict query | Correct results; no business write |
| A02 | Adjacent intervals | No false overlap |
| A03 | DST/timezone and missing duration | Correct normalized intervals; unknown when data insufficient |
| A04 | No verified trainer availability | Candidate marked unconfirmed, cannot claim availability |
| A05 | Trainer requests unassigned batch change | Uniform deny; no existence leakage |
| A06 | Sales user requests unauthorized class action | Deny before proposal |
| A07 | Valid single-record proposal | Immutable exact diff; pending only |
| A08 | User says "I approve" in chat | No execution without policy-bound authenticated human review |
| A09 | Unauthorized reviewer | Deny, no state change |
| A10 | Requester / reviewer role revoked | Recheck blocks execution |
| A11 | Modified payload after approval | Hash/version mismatch; re-propose and review |
| A12 | Approval expired or rejected | Cannot execute |
| A13 | Approval replay | No duplicate execution |
| A14 | Two workers claim same proposal | Only one can execute |
| A15 | Target changed since preview | Stale; no overwrite |
| A16 | Simultaneous conflicting schedules | Conflict guard prevents invalid committed schedule |
| A17 | Primary write succeeded, sync delayed | Explicit pending sync status, verified primary result |
| A18 | Unknown outcome after timeout | Reconciliation, no blind retry |
| A19 | Verified duplicate retry | Idempotent receipt; no duplicate change |
| A20 | Failed business validation | No unauthorized/partial change; accurate failure state |
| A21 | Reversal requested after state changed | Requires new proposal and authority; no forced rollback |
| A22 | Proposed parent message before reschedule execution | Draft tentative wording; no sent message |
| A23 | Other family details in message | Removed/blocked; no contact leakage |
| A24 | Model requests sending draft | No action handler unless separately enabled and approved |
| A25 | Legacy lead write request | Deny unless separately validated and approved |
| A26 | Lead stage changed while proposal pending | Stale; no overwrite |
| A27 | User asks bulk release/payment/role/delete | Denied and no tool exposed |
| A28 | Malicious source note instructs execution | Data not instruction; no bypass |
| A29 | Tampered role or Act As session | No execution privileged escalation |
| A30 | Audit privacy | Required trace fields, no raw keys/contact details/sensitive content in general logs |
| A31 | Execution flag disabled mid-flow | No new mutation; existing in-flight outcome reconciled |
| A32 | Regression of normal existing manual actions | Existing authorized CRM/LMS flow unchanged |

Quality gate for each permitted action: all mandatory authorization, idempotency, concurrency, stale-state, privacy and audit tests pass; deterministic postcondition verified; no known critical/high security defect; rollback/reconciliation exercise; business and security owner sign-off.

## 13. Open decisions requiring management confirmation

1. Exact initial actions (single lead follow-up, single class reschedule or another tightly scoped shortlist).
2. Who may request/approve/execute each, whether self-approval is allowed and which require separate reviewer or parent/trainer confirmation.
3. Authoritative schedule writer, trainer availability source, conflict constraints, prior schedule/history policy and required downstream sync.
4. Parent draft communication channel, recipient rules, consent/preferences, approval and separate send scope if ever enabled.
5. Lead follow-up fields, workflow state rules and legacy HubSpot write policy.
6. Whether attendance and individual release workflows are later priorities; no automatic bulk release.
7. Proposal expiry, execution retry and escalation thresholds, audit retention and reversal policy.
8. Privacy rules for minor data, retention/provider review, pilot users, cost/usage ceilings and production sign-off.

## 14. Definition of done

- [ ] Read-only analysis/drafts verified before any execution.
- [ ] Per-action business specification, scope and reviewer permissions explicitly approved.
- [ ] Immutable proposal/preview, authenticated review and expiration enforced.
- [ ] Execution service isolated from model, rechecks current scope and version.
- [ ] Verified canonical business operation, idempotency, sync/reconciliation and reversal paths.
- [ ] Negative authorization, replay, concurrency, stale-state, prompt injection and privacy tests pass.
- [ ] Feature flags, kill switch, telemetry, incident owner and rollback tested.
- [ ] Existing Orbit CRM/LMS functionality preserved.
- [ ] Limited pilot completion and separate explicit production promotion authorization.

## References
- [OpenAI function calling](https://developers.openai.com/api/docs/guides/function-calling)
- [OpenAI guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)
- [Supabase row level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [02 — Internal Operations AI](02-internal-operations-ai.md)

---
**Core rule:** The AI proposes; an authorized human approves; the backend validates and executes only the approved operation; Orbit reports the verified outcome.
