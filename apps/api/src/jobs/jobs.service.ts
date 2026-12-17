import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { rankJobsForStudent, rankStudentsForJob } from '@repo/matching-engine';
import {
  JobStatus,
  type CreateJobInput,
  type MatchPreviewInput,
} from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import { SkillsService } from '../skills/skills.service.js';
import { toProficiencyLevel } from '../students/students.service.js';

@Injectable()
export class JobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly skillsService: SkillsService,
  ) {}

  async listOpenJobs(roleCategory?: string) {
    return this.prisma.client.job.findMany({
      where: {
        status: JobStatus.OPEN,
        ...(roleCategory ? { roleCategory } : {}),
      },
      orderBy: { createdAt: 'desc' },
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
    });
  }

  async matchPreview(input: MatchPreviewInput) {
    const [jobs, taxonomy] = await Promise.all([
      this.prisma.client.job.findMany({
        where: {
          status: JobStatus.OPEN,
          ...(input.roleCategory ? { roleCategory: input.roleCategory } : {}),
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

    const ranked = rankJobsForStudent(
      input.skills.map((s) => ({
        skillId: s.skillId,
        level: toProficiencyLevel(s.level),
      })),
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

  async getJobById(id: string) {
    const job = await this.prisma.client.job.findUnique({
      where: { id },
      include: {
        companyProfile: {
          select: {
            id: true,
            companyName: true,
            website: true,
            address: true,
            size: true,
            description: true,
            isVerified: true,
          },
        },
        skills: {
          include: {
            skill: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });
    if (!job) {
      throw new NotFoundException('Không tìm thấy tin tuyển dụng');
    }
    return job;
  }

  async listCompanyJobs(userId: string) {
    const company = await this.prisma.client.companyProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!company) {
      throw new NotFoundException('Doanh nghiệp chưa thiết lập hồ sơ');
    }

    return this.prisma.client.job.findMany({
      where: { companyProfileId: company.id },
      orderBy: { createdAt: 'desc' },
      include: {
        skills: {
          include: {
            skill: { select: { id: true, name: true, slug: true } },
          },
        },
        _count: { select: { applications: true } },
      },
    });
  }

  async createJob(userId: string, input: CreateJobInput) {
    const company = await this.prisma.client.companyProfile.findUnique({
      where: { userId },
      select: { id: true, isVerified: true },
    });
    if (!company) {
      throw new NotFoundException('Vui lòng hoàn thiện hồ sơ doanh nghiệp trước khi đăng tin');
    }

    return this.prisma.client.job.create({
      data: {
        companyProfileId: company.id,
        title: input.title,
        roleCategory: input.roleCategory,
        jobType: input.jobType,
        workMode: input.workMode,
        location: input.location,
        allowanceText: input.allowanceText ?? null,
        description: input.description,
        deadline: input.deadline ? new Date(input.deadline) : null,
        status: company.isVerified ? JobStatus.OPEN : JobStatus.PENDING_REVIEW,
        skills: {
          create: input.skills.map((s) => ({
            skillId: s.skillId,
            requirementType: s.requirementType,
            minLevel: s.minLevel,
          })),
        },
      },
      include: {
        skills: {
          include: {
            skill: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });
  }

  async updateJobStatusByCompany(
    userId: string,
    jobId: string,
    status: JobStatus,
  ) {
    const company = await this.prisma.client.companyProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    const job = await this.prisma.client.job.findUnique({
      where: { id: jobId },
      select: { id: true, companyProfileId: true },
    });
    if (!job) {
      throw new NotFoundException('Không tìm thấy tin tuyển dụng');
    }
    if (!company || job.companyProfileId !== company.id) {
      throw new ForbiddenException('Bạn không có quyền chỉnh sửa tin tuyển dụng này');
    }

    return this.prisma.client.job.update({
      where: { id: jobId },
      data: { status },
    });
  }

  async getRecommendedCandidates(userId: string, jobId: string) {
    const company = await this.prisma.client.companyProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    const job = await this.prisma.client.job.findUnique({
      where: { id: jobId },
      include: { skills: true },
    });
    if (!job) {
      throw new NotFoundException('Không tìm thấy tin tuyển dụng');
    }
    if (!company || job.companyProfileId !== company.id) {
      throw new ForbiddenException('Bạn không có quyền xem gợi ý cho tin tuyển dụng này');
    }

    const [students, taxonomy] = await Promise.all([
      this.prisma.client.studentProfile.findMany({
        include: {
          user: { select: { fullName: true, email: true } },
          skills: {
            include: {
              skill: { select: { id: true, name: true, slug: true } },
            },
          },
        },
      }),
      this.skillsService.listAllNodes(),
    ]);

    const ranked = rankStudentsForJob(
      job.skills.map((js) => ({
        skillId: js.skillId,
        requirementType: js.requirementType,
        minLevel: toProficiencyLevel(js.minLevel),
      })),
      students.map((st) => ({
        studentId: st.id,
        skills: st.skills.map((s) => ({
          skillId: s.skillId,
          level: toProficiencyLevel(s.level),
        })),
      })),
      taxonomy,
    );

    const studentMap = new Map(students.map((s) => [s.id, s]));

    return ranked.map((item) => ({
      student: studentMap.get(item.studentId),
      match: item.match,
    }));
  }
}
