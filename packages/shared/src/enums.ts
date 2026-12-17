export const UserRole = {
  STUDENT: 'STUDENT',
  COMPANY: 'COMPANY',
  ADMIN: 'ADMIN',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const WorkMode = {
  ONSITE: 'ONSITE',
  HYBRID: 'HYBRID',
  REMOTE: 'REMOTE',
} as const;
export type WorkMode = (typeof WorkMode)[keyof typeof WorkMode];

export const JobType = {
  INTERNSHIP: 'INTERNSHIP',
  FRESHER: 'FRESHER',
  PART_TIME: 'PART_TIME',
} as const;
export type JobType = (typeof JobType)[keyof typeof JobType];

export const JobStatus = {
  PENDING_REVIEW: 'PENDING_REVIEW',
  OPEN: 'OPEN',
  CLOSED: 'CLOSED',
  REJECTED: 'REJECTED',
} as const;
export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];

export const ApplicationStatus = {
  SUBMITTED: 'SUBMITTED',
  REVIEWING: 'REVIEWING',
  INTERVIEW: 'INTERVIEW',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
} as const;
export type ApplicationStatus =
  (typeof ApplicationStatus)[keyof typeof ApplicationStatus];

export const SkillRequirementType = {
  MUST_HAVE: 'MUST_HAVE',
  NICE_TO_HAVE: 'NICE_TO_HAVE',
} as const;
export type SkillRequirementType =
  (typeof SkillRequirementType)[keyof typeof SkillRequirementType];

export const ProficiencyLevel = {
  BASIC: 1,
  PROJECT: 2,
  PROFICIENT: 3,
} as const;
export type ProficiencyLevel =
  (typeof ProficiencyLevel)[keyof typeof ProficiencyLevel];
