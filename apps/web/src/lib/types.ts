import type {
  ApplicationStatus,
  JobStatus,
  JobType,
  MatchResult,
  SkillRequirementType,
  UserRole,
  WorkMode,
} from '@repo/shared';

export interface AuthUserDto {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface AuthResponseDto {
  accessToken: string;
  user: AuthUserDto;
}

export interface SkillDto {
  id: string;
  name: string;
  slug: string;
  groupId: string;
  parentId: string | null;
  aliases: string[];
  description: string | null;
  isActive: boolean;
  parent?: { id: string; name: string; slug: string } | null;
}

export interface SkillGroupDto {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  skills: SkillDto[];
}

export interface JobSkillDto {
  jobId: string;
  skillId: string;
  requirementType: SkillRequirementType;
  minLevel: number;
  skill: { id: string; name: string; slug: string };
}

export interface JobDto {
  id: string;
  title: string;
  roleCategory: string;
  jobType: JobType;
  workMode: WorkMode;
  location: string;
  allowanceText: string | null;
  description: string;
  status: JobStatus;
  createdAt: string;
  companyProfile: {
    id: string;
    companyName: string;
    address: string;
    website?: string | null;
    size?: string | null;
    description?: string | null;
    isVerified?: boolean;
  };
  skills: JobSkillDto[];
  _count?: { applications: number };
}

export interface RecommendedJobDto {
  job: JobDto;
  match: MatchResult;
}

export interface StudentProfileDto {
  id: string;
  studentCode: string | null;
  major: string;
  academicYear: number;
  gpa: number | null;
  githubUrl: string | null;
  portfolioUrl: string | null;
  bio: string | null;
  skills: Array<{
    skillId: string;
    level: number;
    skill: { id: string; name: string; slug: string; groupId: string };
  }>;
}

export interface ApplicationDto {
  id: string;
  jobId: string;
  status: ApplicationStatus;
  coverNote: string | null;
  matchScoreSnapshot: number | null;
  createdAt: string;
  job?: {
    id: string;
    title: string;
    location: string;
    jobType: JobType;
    companyProfile: { companyName: string };
  };
  studentProfile?: {
    id: string;
    major: string;
    academicYear: number;
    gpa: number | null;
    githubUrl: string | null;
    user: { fullName: string; email: string };
    skills: Array<{
      skillId: string;
      level: number;
      skill: { id: string; name: string; slug: string };
    }>;
  };
}

export interface AdminStatsDto {
  overview: {
    studentCount: number;
    companyCount: number;
    openJobCount: number;
    pendingJobCount: number;
    applicationCount: number;
  };
  topDemandedSkills: Array<{
    skillId: string;
    skillName: string;
    demandCount: number;
    supplyCount: number;
    gapCount: number;
  }>;
  topGapSkills: Array<{
    skillId: string;
    skillName: string;
    demandCount: number;
    supplyCount: number;
    gapCount: number;
  }>;
}

export const LEVEL_LABELS: Record<number, string> = {
  1: 'Cơ bản',
  2: 'Đã làm đồ án',
  3: 'Thành thạo',
};
