import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const sql=readFileSync(new URL("../supabase/migrations/20261201_crm_student_enrollment_statuses.sql",import.meta.url),"utf8");
test("status database constraints include new statuses for both lifecycle fields",()=>{
 assert.match(sql,/student_enrollments_status_check/);
 assert.match(sql,/students_status_check/);
 assert.match(sql,/'On Break','Inactive'/);
});
test("no student row or LMS enrolment changes in schema migration",()=>{
 assert.doesNotMatch(sql,/UPDATE\s+public\.(?:students|student_enrollments|batch_students)/i);
 assert.doesNotMatch(sql,/DELETE\s+FROM/i);
 assert.doesNotMatch(sql,/DROP TABLE/i);
});
