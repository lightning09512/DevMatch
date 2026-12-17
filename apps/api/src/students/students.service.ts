import { Injectable, NotFoundException } from '@nestjs/common';
import {
  evaluateSkillMatch,
  rankJobsForStudent,
} from '@repo/matching-engine';
import {
  JobStatus,
  ProficiencyLevel,
  type StudentSkillInput,
  type UpsertStudentProfileInput,
} from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import { SkillsService } from '../skills/skills.service.js';

export function toProficiencyLevel(level: number): ProficiencyLevel {
  if (level <= 1) return ProficiencyLevel.BASIC;
  if (level === 2) return ProficiencyLevel.PROJECT;
  return ProficiencyLevel.PROFICIENT;
}

@Injectable()
export class StudentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly skillsService: SkillsService,
  ) {}

  async getMyProfile(userId: string) {
    const profile = await this.prisma.client.studentProfile.findUnique({
      where: { userId },
      include: {
        skills: {
          include: {
            skill: {
              select: { id: true, name: true, slug: true, groupId: true },
            },
          },
        },
      },
    });
    if (!profile) {
      throw new NotFoundException('Sinh viên chưa thiết lập hồ sơ');
    }
    return profile;
  }

  async upsertMyProfile(userId: string, input: UpsertStudentProfileInput) {
    return this.prisma.client.$transaction(async (tx) => {
      const profile = await tx.studentProfile.upsert({
        where: { userId },
        update: {
          studentCode: input.studentCode ?? null,
          major: input.major,
          academicYear: input.academicYear,
          gpa: input.gpa ?? null,
          githubUrl: input.githubUrl || null,
          portfolioUrl: input.portfolioUrl || null,
          bio: input.bio ?? null,
        },
        create: {
          userId,
          studentCode: input.studentCode ?? null,
          major: input.major,
          academicYear: input.academicYear,
          gpa: input.gpa ?? null,
          githubUrl: input.githubUrl || null,
          portfolioUrl: input.portfolioUrl || null,
          bio: input.bio ?? null,
        },
      });

      await tx.studentSkill.deleteMany({
        where: { studentProfileId: profile.id },
      });

      if (input.skills.length > 0) {
        await tx.studentSkill.createMany({
          data: input.skills.map((item) => ({
            studentProfileId: profile.id,
            skillId: item.skillId,
            level: item.level,
          })),
        });
      }

      return tx.studentProfile.findUniqueOrThrow({
        where: { id: profile.id },
        include: {
          skills: {
            include: {
              skill: {
                select: { id: true, name: true, slug: true, groupId: true },
              },
            },
          },
        },
      });
    });
  }

  async getRecommendedJobs(userId: string, roleCategory?: string) {
    const profile = await this.prisma.client.studentProfile.findUnique({
      where: { userId },
      include: { skills: true },
    });

    if (!profile) {
      throw new NotFoundException('Vui lòng tạo hồ sơ kỹ năng trước khi xem gợi ý');
    }

    const [jobs, taxonomy] = await Promise.all([
      this.prisma.client.job.findMany({
        where: {
          status: JobStatus.OPEN,
          ...(roleCategory ? { roleCategory } : {}),
        },
        include: {
          companyProfile: {
            select: { id: true, companyName: true, address: true, isVerified: true },
          },
          skills: {
            include: {
              skill: { select: { id: true, name: true, slug: true } },
            },
          },
        },
      }),
      this.skillsService.listAllNodes(),
    ]);

    const studentSkills: StudentSkillInput[] = profile.skills.map((s) => ({
      skillId: s.skillId,
      level: toProficiencyLevel(s.level),
    }));

    const ranked = rankJobsForStudent(
      studentSkills,
      jobs.map((job) => ({
        jobId: job.id,
        requirements: job.skills.map((js) => ({
          skillId: js.skillId,
          requirementType: js.requirementType,
          minLevel: toProficiencyLevel(js.minLevel),
        })),
      })),
      taxonomy,
    );

    const jobMap = new Map(jobs.map((j) => [j.id, j]));

    return ranked.map((item) => ({
      job: jobMap.get(item.jobId),
      match: item.match,
    }));
  }

  async getJobMatchDetail(userId: string, jobId: string) {
    const [profile, job, taxonomy] = await Promise.all([
      this.prisma.client.studentProfile.findUnique({
        where: { userId },
        include: { skills: true },
      }),
      this.prisma.client.job.findUnique({
        where: { id: jobId },
        include: {
          companyProfile: {
            select: { id: true, companyName: true, website: true, address: true },
          },
          skills: {
            include: {
              skill: { select: { id: true, name: true, slug: true } },
            },
          },
        },
      }),
      this.skillsService.listAllNodes(),
    ]);

    if (!profile) {
      throw new NotFoundException('Vui lòng tạo hồ sơ kỹ năng trước');
    }
    if (!job) {
      throw new NotFoundException('Không tìm thấy tin tuyển dụng');
    }

    const match = evaluateSkillMatch(
      profile.skills.map((s) => ({
        skillId: s.skillId,
        level: toProficiencyLevel(s.level),
      })),
      job.skills.map((js) => ({
        skillId: js.skillId,
        requirementType: js.requirementType,
        minLevel: toProficiencyLevel(js.minLevel),
      })),
      taxonomy,
    );

    return { job, match };
  }

  async listSavedJobs(userId: string) {
    const student = await this.prisma.client.studentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!student) return [];

    return this.prisma.client.savedJob.findMany({
      where: { studentProfileId: student.id },
      orderBy: { createdAt: 'desc' },
      include: {
        job: {
          include: {
            companyProfile: {
              select: { id: true, companyName: true, address: true, isVerified: true },
            },
            skills: {
              include: { skill: { select: { id: true, name: true, slug: true } } },
            },
          },
        },
      },
    });
  }

  async saveJob(userId: string, jobId: string) {
    const student = await this.prisma.client.studentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!student) {
      throw new NotFoundException('Vui lòng tạo hồ sơ kỹ năng trước khi lưu việc làm');
    }

    const job = await this.prisma.client.job.findUnique({
      where: { id: jobId },
      select: { id: true },
    });
    if (!job) {
      throw new NotFoundException('Không tìm thấy tin tuyển dụng');
    }

    return this.prisma.client.savedJob.upsert({
      where: {
        studentProfileId_jobId: { studentProfileId: student.id, jobId },
      },
      update: {},
      create: { studentProfileId: student.id, jobId },
    });
  }

  async unsaveJob(userId: string, jobId: string) {
    const student = await this.prisma.client.studentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!student) return { deleted: false };

    await this.prisma.client.savedJob.deleteMany({
      where: { studentProfileId: student.id, jobId },
    });
    return { deleted: true };
  }
}
