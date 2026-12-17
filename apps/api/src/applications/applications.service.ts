import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { evaluateSkillMatch } from '@repo/matching-engine';
import {
  ApplicationStatus,
  JobStatus,
  type CreateApplicationInput,
} from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import { SkillsService } from '../skills/skills.service.js';
import { toProficiencyLevel } from '../students/students.service.js';

@Injectable()
export class ApplicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly skillsService: SkillsService,
  ) {}

  async apply(userId: string, input: CreateApplicationInput) {
    const [student, job, taxonomy] = await Promise.all([
      this.prisma.client.studentProfile.findUnique({
        where: { userId },
        include: { skills: true },
      }),
      this.prisma.client.job.findUnique({
        where: { id: input.jobId },
        include: { skills: true },
      }),
      this.skillsService.listAllNodes(),
    ]);

    if (!student) {
      throw new BadRequestException('Vui lòng tạo hồ sơ kỹ năng trước khi ứng tuyển');
    }
    if (!job || job.status !== JobStatus.OPEN) {
      throw new NotFoundException('Tin tuyển dụng không tồn tại hoặc đã đóng');
    }

    const existing = await this.prisma.client.application.findUnique({
      where: {
        jobId_studentProfileId: {
          jobId: job.id,
          studentProfileId: student.id,
        },
      },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException('Bạn đã ứng tuyển vào vị trí này trước đó');
    }

    const match = evaluateSkillMatch(
      student.skills.map((s) => ({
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

    return this.prisma.client.application.create({
      data: {
        jobId: job.id,
        studentProfileId: student.id,
        coverNote: input.coverNote ?? null,
        matchScoreSnapshot: match.totalScore,
      },
    });
  }

  async listMyApplications(userId: string) {
    const student = await this.prisma.client.studentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!student) {
      return [];
    }

    return this.prisma.client.application.findMany({
      where: { studentProfileId: student.id },
      orderBy: { createdAt: 'desc' },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            location: true,
            jobType: true,
            companyProfile: { select: { companyName: true } },
          },
        },
      },
    });
  }

  async listJobApplicationsForCompany(userId: string, jobId: string) {
    const [company, job] = await Promise.all([
      this.prisma.client.companyProfile.findUnique({
        where: { userId },
        select: { id: true },
      }),
      this.prisma.client.job.findUnique({
        where: { id: jobId },
        select: { id: true, companyProfileId: true },
      }),
    ]);

    if (!job) {
      throw new NotFoundException('Không tìm thấy tin tuyển dụng');
    }
    if (!company || job.companyProfileId !== company.id) {
      throw new ForbiddenException('Bạn không có quyền xem danh sách ứng viên này');
    }

    return this.prisma.client.application.findMany({
      where: { jobId },
      orderBy: [{ matchScoreSnapshot: 'desc' }, { createdAt: 'desc' }],
      include: {
        studentProfile: {
          include: {
            user: { select: { fullName: true, email: true } },
            skills: {
              include: {
                skill: { select: { id: true, name: true, slug: true } },
              },
            },
          },
        },
      },
    });
  }

  async updateStatusByCompany(
    userId: string,
    applicationId: string,
    status: ApplicationStatus,
  ) {
    const [company, application] = await Promise.all([
      this.prisma.client.companyProfile.findUnique({
        where: { userId },
        select: { id: true },
      }),
      this.prisma.client.application.findUnique({
        where: { id: applicationId },
        include: { job: { select: { companyProfileId: true } } },
      }),
    ]);

    if (!application) {
      throw new NotFoundException('Không tìm thấy hồ sơ ứng tuyển');
    }
    if (!company || application.job.companyProfileId !== company.id) {
      throw new ForbiddenException('Bạn không có quyền cập nhật trạng thái ứng tuyển này');
    }

    return this.prisma.client.application.update({
      where: { id: applicationId },
      data: { status },
    });
  }
}
