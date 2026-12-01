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


-- LMS supports only the legacy status vocabulary. Normalize the outbound
-- integration payload (not the CRM row) to avoid sync failures and avoid
-- changes to LMS schema, attendance, batch membership or portal permissions.
CREATE OR REPLACE FUNCTION orbit_integration.lms_compatible_student_status(
 p_entity text,p_status text
) RETURNS text
LANGUAGE sql IMMUTABLE
SET search_path TO ''
AS $fn$
 SELECT CASE
   WHEN p_entity='student_enrollments' AND p_status IN ('On Break','Inactive')
     THEN 'Paused'
   WHEN p_entity='students' AND p_status='On Break'
     THEN 'Paused'
   ELSE p_status
 END;
$fn$;
REVOKE ALL ON FUNCTION orbit_integration.lms_compatible_student_status(text,text)
 FROM PUBLIC,anon,authenticated;

-- Keep original record and status in CRM; transform only the outbox envelope.
-- The original audit trigger is preserved, and the dispatch uses existing
-- secret-protected CRM->LMS endpoint.
CREATE OR REPLACE FUNCTION orbit_integration.capture_student_event()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','orbit_integration'
AS $function$
DECLARE
 v_record jsonb;
BEGIN
 v_record:=pg_catalog.jsonb_set(
   pg_catalog.to_jsonb(NEW),'{status}',
   pg_catalog.to_jsonb(orbit_integration.lms_compatible_student_status(
     TG_TABLE_NAME,NEW.status))
 );
 INSERT INTO orbit_integration.crm_sync_outbox(
  entity,entity_id,payload,state,attempts,request_id,next_attempt_at,modified_at)
 VALUES(
  TG_TABLE_NAME,NEW.id,
  pg_catalog.jsonb_build_object('type',TG_OP,'table',TG_TABLE_NAME,'schema','public','record',v_record),
  'pending',0,NULL,now(),now()
 )
 ON CONFLICT(entity,entity_id) DO UPDATE
 SET payload=excluded.payload,state='pending',attempts=0,request_id=NULL,
  next_attempt_at=now(),modified_at=now(),delivered_at=NULL,last_error=NULL;
 PERFORM orbit_integration.dispatch_event(TG_TABLE_NAME,NEW.id);
 RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION orbit_integration.lms_compatible_student_status(text,text) IS
 'Outbound CRM-to-LMS compatibility mapping only. CRM stores original course status. LMS receives Paused for course On Break/Inactive and profile On Break.';
