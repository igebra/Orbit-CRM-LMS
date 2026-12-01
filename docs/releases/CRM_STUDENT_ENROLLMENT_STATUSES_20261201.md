# CRM Students: enrollment status consistency (1 December 2026)

## Issue verified
The CRM `students.status` column is an independent profile-level status (default Active), while `student_enrollments.status` is the per-course lifecycle. The directory previously displayed the raw profile flag, so a student with a Paused enrollment could appear Active in the directory and profile card. The published CRM Students dashboard counters also incorrectly reported all 49 profiles as active.

## Approved fix
- Directory Status, Student Detail header and Student Detail Status row display an **operational enrollment-derived status** using the same reusable function. Profile Status is explicitly identified as the manual override when editing.
- If a student has one course, its enrollment status is shown when profile status is Active.
- If several courses are enrolled, **any Active course means the overall student status is Active**; otherwise choose the highest-priority remaining status (Paused, On Break, Inactive, Completed, Cancelled). Individual course statuses remain visible and editable in the Course Enrollments table.
- A manually set non-Active **profile** status overrides enrollment-based display (useful for an explicitly Inactive, On Break, Paused or Completed profile).
- A student without enrollments keeps their existing profile status.
- The student-list active-count summary and active-by-programme cards use the consistent operational status; the existing programme rule still requires Active enrollment and counts a student once per programme.
- Add `Inactive` and `On Break` to the Course Enrollments dropdown. Keep all old statuses: Active, Paused, Completed, Cancelled. Add `On Break` to the separately editable profile status, where `Inactive` already existed.
- Extend the CRM-only Postgres CHECK constraints so saving the new values succeeds. No historical enrollment/student rows are rewritten.

## Boundaries and QA
- CRM repo `igebra/Orbit-CRM-LMS` and CRM Supabase only. **Do not alter LMS portal access, class history, CRM batch/student membership, payments, or CRM→LMS integration triggers.**
- Existing enrollment-change actions still update only the selected `student_enrollments` record. `students.status` is left unchanged, preserving profile/account lifecycle and sync rules.
- Verify active+paused multi-course, all-paused single-course, no course, explicit Inactive manual override, new database values and CRM refresh after saving.
- CI: Node tests, Next.js build and preview. After database CHECK migration, verify schema constraints and sample status through read-only SQL; release frontend only after build READY.

## CRM→LMS status compatibility
The existing authenticated LMS sync endpoint supports course values `Active`, `Paused`, `Completed`, and `Cancelled`, and profile values `Active`, `Paused`, `Completed`, and `Inactive`. The CRM sync outbox now maps **course On Break and Inactive → LMS Paused** and **profile On Break → LMS Paused** when sending to LMS. The CRM row, audit event, student status display and manual profile override retain the original values. The current LMS application, database, batch membership, timetable and academic history are not modified. The mapping is reversible on future status changes and uses the existing secure integration endpoint.
