export const ENROLLMENT_STATUSES: readonly string[];
export const PROFILE_STATUSES: readonly string[];
export function visibleStudentStatus(profileStatus:string|null|undefined,enrollmentStatuses:readonly (string|null|undefined)[]):string;
