import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");

test("CRM Students list computes course-derived status instead of showing the raw profile flag",()=>{
 const page=source("app/students/page.tsx");
 assert.match(page,/visibleStudentStatus\(student\.status,statuses\.get\(student\.id\)\|\|\[\]\)/);
 assert.match(page,/statusByStudent\.get\(student\.id\) \|\| student\.status/);
 assert.doesNotMatch(page,/>\{student\.status\}<\/span>/);
});
test("profile and directory use the same status rule",()=>{
 const detail=source("app/students/[id]/page.tsx");
 assert.match(detail,/visibleStudentStatus\(student\?\.status,enrollments\.map\(row=>row\.status\)\)/);
 assert.match(detail,/\{studentDisplayStatus\}/);
 assert.match(detail,/ENROLLMENT_STATUSES\.map/);
 assert.match(detail,/PROFILE_STATUSES\.map/);
});
test("changing a course status updates only that enrollment, not student account or LMS batch membership",()=>{
 const detail=source("app/students/[id]/page.tsx");
 const change=detail.slice(detail.indexOf("async function updateEnrollmentStatus("),detail.indexOf("  if (loading || !student)",detail.indexOf("async function updateEnrollmentStatus(")));
 assert.match(change,/from\("student_enrollments"\)/);
 assert.match(change,/\.eq\("id", row\.id\)/);
 assert.doesNotMatch(change,/from\("students"\)/);
 assert.doesNotMatch(change,/from\("batch_students"\)/);
});
test("active programme tiles still require active course enrollment and non-paused student",()=>{
 const directory=source("app/students/page.tsx");
 assert.match(directory,/statusByStudent\.get\(student\.id\)\?\.toLowerCase\(\) === "active"/);
 assert.match(directory,/row\.status\?\.toLowerCase\(\) !== "active"/);
});
