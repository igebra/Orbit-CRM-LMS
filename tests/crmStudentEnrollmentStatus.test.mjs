import test from "node:test";
import assert from "node:assert/strict";
import {ENROLLMENT_STATUSES,PROFILE_STATUSES,visibleStudentStatus} from "../app/lib/studentEnrollmentStatus.mjs";

test("only Paused enrollment overrides default Active profile in CRM",()=>{
 assert.equal(visibleStudentStatus("Active",["Paused"]),"Paused");
 assert.equal(visibleStudentStatus("Active",["On Break"]),"On Break");
 assert.equal(visibleStudentStatus("Active",["Inactive"]),"Inactive");
});
test("multi-course students remain Active if any course is Active",()=>{
 assert.equal(visibleStudentStatus("Active",["Paused","Active"]),"Active");
 assert.equal(visibleStudentStatus("Active",["Completed","On Break"]),"On Break");
 assert.equal(visibleStudentStatus("Active",["Inactive","Paused"]),"Paused");
 assert.equal(visibleStudentStatus("Active",["Completed","Cancelled"]),"Completed");
 assert.equal(visibleStudentStatus("Active",["Cancelled"]),"Cancelled");
});
test("manual non-Active profile overrides course display without editing enrollment history",()=>{
 assert.equal(visibleStudentStatus("Inactive",["Active"]),"Inactive");
 assert.equal(visibleStudentStatus("On Break",["Active"]),"On Break");
 assert.equal(visibleStudentStatus("Paused",["Active"]),"Paused");
});
test("student with no enrollment uses existing profile state",()=>{
 assert.equal(visibleStudentStatus("Active",[]),"Active");
 assert.equal(visibleStudentStatus("Inactive",[]),"Inactive");
});
test("new statuses are available for course and profile dropdowns",()=>{
 for(const s of ["Inactive","On Break"]) {
  assert.ok(ENROLLMENT_STATUSES.includes(s));
  assert.ok(PROFILE_STATUSES.includes(s));
 }
 assert.deepEqual([...ENROLLMENT_STATUSES],["Active","Paused","On Break","Inactive","Completed","Cancelled"]);
});
