# 01 — Orbit Ontology and Business Knowledge Graph (OBKG)

**Version:** 1.0 — repository-safe design summary  
**Date:** 17 December 2026  
**Status:** Proposed semantic foundation; implementation and verification pending.

## 1. Purpose

Orbit's federated business knowledge graph connects approved CRM and LMS facts through a common ontology. The ontology defines entities, relationships, meaning, and business constraints. A populated or virtual graph represents authorized actual records under those definitions. It is not necessary to merge existing databases or purchase a separate graph platform.

The original private relationship audit is maintained in the Tool Development Library. This document deliberately omits production identifiers, detailed schema/grant findings, individual records, credentials and private infrastructure details.

## 2. Logical entities

| Entity | Meaning | Logical primary source |
|---|---|---|
| Lead | Prospective customer; assigned pipeline stage | CRM |
| Legacy lead | Imported historical prospect, kept distinct until validated deduplication | CRM legacy integration |
| Lead activity | Approved follow-up or business activity | CRM |
| Student | CRM-managed learner master or LMS-only institutional learner | CRM or LMS per membership |
| Parent | Authorized linked guardian using explicit access relationship | Relevant authorized portal |
| Trainer | Staff member assigned to eligible delivery work | CRM master; validate assignment source |
| Course | Curriculum classification and learning taxonomy | LMS |
| Enrollment | Learner membership in a course | CRM for CRM-managed records; LMS for institutional records |
| Batch | Group of learners in a defined course/cohort | CRM-managed or LMS-only by cohort type |
| Class session | One scheduled or delivered class instance | Actual schedule source verified; delivery records LMS |
| Attendance | Recorded relationship between learner and delivered class | LMS |
| Curriculum | Topics, lessons and learning objectives | LMS |
| Learning resource | Lesson deck, worksheet, homework, recording or other approved resource/version | LMS |
| Content release | Explicit access to an authorized learning resource | LMS |
| Assignment/submission | Published learning task and learner attempt | LMS |
| Fee summary | Authorized linked learner payment summary | CRM |
| Institutional cohort | AQMATiCS programme membership and learning progress | LMS |
| User / permission | Active identity, role and resource/module authorization | Relevant source independently |

All source decisions are design recommendations pending actual integration and source-writer verification; source label alone does not prove record identity.

## 3. Semantic relationship map

```mermaid
flowchart LR
  Lead -->|may link to| Learner
  Guardian -->|authorized access to| Learner
  Learner -->|has| Enrollment
  Enrollment -->|is for| Course
  Learner -->|member of| Batch
  Batch -->|delivers| Course
  Trainer -->|assigned to| Batch
  Batch -->|contains| Class
  Learner -->|has| Attendance
  Attendance -->|recorded for| Class
  Course -->|contains| Curriculum
  Curriculum -->|has| Resource
  Resource -->|authorized by| Release
  Learner -->|recipient of| Release
  Class -->|has| Assignment
  Learner -->|makes| Submission
  Submission -->|responds to| Assignment
  Learner -->|eligible linked| FeeSummary
  User -->|has approved| Permission
```

## 4. Identity, ownership and provenance

- Keep CRM and LMS as separate sources. Use explicit, verified cross-source mappings only; no name/email matching or assumptions that local identifiers coincide.
- Define canonical identity by entity type and source; retain actual writer, mapping version, source and retrieval timestamp.
- Distinguish CRM-managed and LMS-only/programme-managed records. Do not overwrite institutional learning data from CRM.
- Confirm source writers, record freshness and synchronization direction before joining mirrored records or calculating combined totals.
- When identity or freshness is uncertain, return separately authorized facts with an explicit caveat rather than inventing a merged record.
- Keep legacy lead reporting separate from current lead metrics until duplicate and conversion rules are confirmed.

## 5. Business relationship rules

- One learner may have multiple course enrollments, subject to actual approved application records; counts of learners and enrollments are not interchangeable.
- Batch membership is the learner-to-batch relationship; trainer assignment is a distinct relationship with effective scope and history.
- Class delivery and scheduling must distinguish scheduled, completed, cancelled, rescheduled and unknown states after actual status definitions are confirmed.
- Attendance and homework completion require verified denominator and status definitions. Missing is not equivalent to absent or incomplete.
- Preserve distinct learner states such as Active, Paused, On Break and Inactive. Historical access policy is pending confirmation.
- Released content is evaluated per learner, resource, active grant, scope and release state. Archive/withdrawal/revocation must be respected.
- A parent may receive a confirmed linked child's fee summary only. The parent-facing feature is not part of the internal operations AI pilot.
- AQMATiCS and legacy HubSpot are in overall approved scope under existing access controls.
- Human-approved actions are a later Orbit AI capability; the [Internal Operations AI](02-internal-operations-ai.md) stage is business-data read-only.

## 6. Permission model and retrieval

Each traversal of a relationship must enforce authorization. An account that can view a batch is not automatically allowed to view unrelated student details, payments, private resources or staff records. A user-selected role, AI instruction or claimed authorization cannot grant access.

- Student: own authorized records and released material in subsequent student phase.
- Parent: explicitly linked child only; separately verified fee summary.
- Trainer: assigned batch/record scope, approved resources, independent extra module grants only when validated.
- Internal staff: active account and module, programme, row and field permissions.
- Admin and Superadmin: existing approved scope; no unrestricted model-to-database access.
- Unauthenticated, inactive, revoked or ambiguous caller: deny by default.

Implement typed, allowlisted read functions and deterministic metrics behind an authenticated server gateway. Authenticate and check current authorization at each request; validate bounded inputs, minimize fields, query the verified source, verify mapping and freshness, return evidence with authorized references, and record privacy-minimized audit metadata. A model receives only the necessary authorized tool result, not database credentials or arbitrary SQL access.

## 7. Pending decisions and implementation gates

- Verify application source and deployment parity, actual sync paths and entity mapping integrity.
- Confirm role combinations, Act As policy, learner status access and assignment rules.
- Verify attendance, homework and lead metric denominators and current business status vocabulary.
- Verify institutional/cohort and legacy module isolation.
- Test unauthorized user, revoked grant, incorrect record, stale mapping, cross-cohort access and prompt-injection scenarios before enabling live retrieval.
- Approve privacy, retention, audit, cost and rollout policies before production.

See [02 — Internal Operations AI](02-internal-operations-ai.md) for the full read-only tool and implementation specification.
