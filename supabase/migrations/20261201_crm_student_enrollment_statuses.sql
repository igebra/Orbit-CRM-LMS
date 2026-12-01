-- CRM-only enrollment lifecycle extension, 2026-12-01.
-- No student statuses, enrollments, memberships or LMS tables are updated.
ALTER TABLE public.student_enrollments
 DROP CONSTRAINT IF EXISTS student_enrollments_status_check;
ALTER TABLE public.student_enrollments
 ADD CONSTRAINT student_enrollments_status_check
 CHECK (status IN ('Active','Paused','On Break','Inactive','Completed','Cancelled'));

ALTER TABLE public.students
 DROP CONSTRAINT IF EXISTS students_status_check;
ALTER TABLE public.students
 ADD CONSTRAINT students_status_check
 CHECK (status IN ('Active','Paused','On Break','Inactive','Completed'));

COMMENT ON COLUMN public.student_enrollments.status IS
 'Course-specific operational status. Changing this does not directly disable the student profile or delete LMS batch membership.';
