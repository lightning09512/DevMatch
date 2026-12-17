import { z } from 'zod';
import {
  ApplicationStatus,
  JobStatus,
  JobType,
  SkillRequirementType,
  UserRole,
  WorkMode,
} from './enums.js';

export const proficiencyLevelSchema = z.number().int().min(1).max(3);

export const registerSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
  fullName: z.string().min(2, 'Họ tên tối thiểu 2 ký tự').max(100),
  role: z.enum([UserRole.STUDENT, UserRole.COMPANY]),
});

export const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

export const studentSkillItemSchema = z.object({
  skillId: z.string().min(1),
  level: proficiencyLevelSchema,
});

export const upsertStudentProfileSchema = z.object({
  studentCode: z.string().max(20).optional(),
  major: z.string().min(2).max(100),
  academicYear: z.number().int().min(1).max(6),
  gpa: z.number().min(0).max(4).optional(),
  githubUrl: z.string().url('URL GitHub không hợp lệ').optional().or(z.literal('')),
  portfolioUrl: z.string().url('URL Portfolio không hợp lệ').optional().or(z.literal('')),
  bio: z.string().max(1000).optional(),
  skills: z.array(studentSkillItemSchema),
});

export const upsertCompanyProfileSchema = z.object({
  companyName: z.string().min(2, 'Tên công ty tối thiểu 2 ký tự').max(150),
  taxCode: z.string().max(30).optional(),
  website: z.string().url('Website không hợp lệ').optional().or(z.literal('')),
  address: z.string().min(5).max(255),
  size: z.string().max(50).optional(),
  description: z.string().max(2000).optional(),
});

export const jobSkillItemSchema = z.object({
  skillId: z.string().min(1),
  requirementType: z.enum([
    SkillRequirementType.MUST_HAVE,
    SkillRequirementType.NICE_TO_HAVE,
  ]),
  minLevel: proficiencyLevelSchema,
});

export const createJobSchema = z.object({
  title: z.string().min(5, 'Tiêu đề tối thiểu 5 ký tự').max(150),
  roleCategory: z.string().min(2).max(80),
  jobType: z.enum([JobType.INTERNSHIP, JobType.FRESHER, JobType.PART_TIME]),
  workMode: z.enum([WorkMode.ONSITE, WorkMode.HYBRID, WorkMode.REMOTE]),
  location: z.string().min(2).max(120),
  allowanceText: z.string().max(80).optional(),
  description: z.string().min(20, 'Mô tả công việc tối thiểu 20 ký tự'),
  deadline: z.string().datetime().optional(),
  skills: z
    .array(jobSkillItemSchema)
    .min(1, 'Cần chọn ít nhất 1 kỹ năng yêu cầu'),
});

export const updateJobStatusSchema = z.object({
  status: z.enum([
    JobStatus.PENDING_REVIEW,
    JobStatus.OPEN,
    JobStatus.CLOSED,
    JobStatus.REJECTED,
  ]),
});

export const createApplicationSchema = z.object({
  jobId: z.string().min(1),
  coverNote: z.string().max(1000).optional(),
});

export const updateApplicationStatusSchema = z.object({
  status: z.enum([
    ApplicationStatus.SUBMITTED,
    ApplicationStatus.REVIEWING,
    ApplicationStatus.INTERVIEW,
    ApplicationStatus.ACCEPTED,
    ApplicationStatus.REJECTED,
  ]),
});

export const upsertSkillSchema = z.object({
  name: z.string().min(1).max(80),
  slug: z.string().min(1).max(80),
  groupId: z.string().min(1),
  parentId: z.string().nullable().optional(),
  aliases: z.array(z.string().min(1)).default([]),
  description: z.string().max(300).optional(),
  isActive: z.boolean().default(true),
});

export const matchPreviewSchema = z.object({
  skills: z.array(studentSkillItemSchema),
  roleCategory: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpsertStudentProfileInput = z.infer<typeof upsertStudentProfileSchema>;
export type UpsertCompanyProfileInput = z.infer<typeof upsertCompanyProfileSchema>;
export type CreateJobInput = z.infer<typeof createJobSchema>;
export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type UpsertSkillInput = z.infer<typeof upsertSkillSchema>;
export type MatchPreviewInput = z.infer<typeof matchPreviewSchema>;
