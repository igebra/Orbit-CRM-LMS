// Course participation and profile/account lifecycle are different CRM fields.
// Show the enrolment-derived operational status when profile status is Active.
// Explicit non-Active profile status acts as a manual override.
export const ENROLLMENT_STATUSES=Object.freeze([
  "Active","Paused","On Break","Inactive","Completed","Cancelled"
]);
export const PROFILE_STATUSES=Object.freeze([
  "Active","Paused","On Break","Inactive","Completed"
]);

export function visibleStudentStatus(profileStatus,enrollmentStatuses=[]) {
  const profile=String(profileStatus||"").trim();
  if(profile && profile!=="Active") return profile;
  const statuses=(enrollmentStatuses||[]).map(value=>String(value||"").trim())
    .filter(Boolean);
  if(statuses.length===0) return profile||"Inactive";
  // A student may take multiple courses concurrently. Any currently Active
  // course means the student is still active; the other course's status is
  // independently visible on the student profile.
  for(const state of ENROLLMENT_STATUSES) {
    if(statuses.includes(state)) return state;
  }
  return profile||"Inactive";
}
