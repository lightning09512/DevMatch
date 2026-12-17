import { performance } from 'node:perf_hooks';
import { Injectable, NotFoundException } from '@nestjs/common';
import { rankJobsForStudent, type MatchOptions } from '@repo/matching-engine';
import {
  JobStatus,
  ProficiencyLevel,
  SkillRequirementType,
  type JobSkillInput,
  type StudentSkillInput,
} from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      studentCount,
      companyCount,
      openJobCount,
      pendingJobCount,
      applicationCount,
      jobSkills,
      studentSkills,
      skills,
    ] = await Promise.all([
      this.prisma.client.studentProfile.count(),
      this.prisma.client.companyProfile.count(),
      this.prisma.client.job.count({ where: { status: JobStatus.OPEN } }),
      this.prisma.client.job.count({ where: { status: JobStatus.PENDING_REVIEW } }),
      this.prisma.client.application.count(),
      this.prisma.client.jobSkill.groupBy({
        by: ['skillId'],
        _count: { skillId: true },
      }),
      this.prisma.client.studentSkill.groupBy({
        by: ['skillId'],
        _count: { skillId: true },
      }),
      this.prisma.client.skill.findMany({
        select: { id: true, name: true, slug: true },
      }),
    ]);

    const skillNameMap = new Map(skills.map((s) => [s.id, s.name]));
    const studentCountMap = new Map(
      studentSkills.map((s) => [s.skillId, s._count.skillId]),
    );

    const topDemandedSkills = jobSkills
      .map((item) => {
        const demandCount = item._count.skillId;
        const supplyCount = studentCountMap.get(item.skillId) ?? 0;
        return {
          skillId: item.skillId,
          skillName: skillNameMap.get(item.skillId) ?? item.skillId,
          demandCount,
          supplyCount,
          gapCount: Math.max(0, demandCount - supplyCount),
        };
      })
      .sort((a, b) => b.demandCount - a.demandCount)
      .slice(0, 10);

    const topGapSkills = [...topDemandedSkills]
      .sort((a, b) => b.gapCount - a.gapCount)
      .slice(0, 10);

    return {
      overview: {
        studentCount,
        companyCount,
        openJobCount,
        pendingJobCount,
        applicationCount,
      },
      topDemandedSkills,
      topGapSkills,
    };
  }

  async listCompanies() {
    return this.prisma.client.companyProfile.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        user: { select: { email: true, fullName: true } },
        _count: { select: { jobs: true } },
      },
    });
  }

  async verifyCompany(companyId: string, isVerified: boolean) {
    const existing = await this.prisma.client.companyProfile.findUnique({
      where: { id: companyId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy doanh nghiệp');
    }
    return this.prisma.client.companyProfile.update({
      where: { id: companyId },
      data: { isVerified },
    });
  }

  async listPendingJobs() {
    return this.prisma.client.job.findMany({
      where: { status: JobStatus.PENDING_REVIEW },
      orderBy: { createdAt: 'desc' },
      include: {
        companyProfile: { select: { id: true, companyName: true } },
        skills: {
          include: { skill: { select: { id: true, name: true } } },
        },
      },
    });
  }

  async reviewJob(jobId: string, status: JobStatus) {
    const existing = await this.prisma.client.job.findUnique({
      where: { id: jobId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy tin tuyển dụng');
    }
    return this.prisma.client.job.update({
      where: { id: jobId },
      data: { status },
    });
  }

  async runEvaluationBenchmark() {
    const taxonomy = await this.prisma.client.skill.findMany({
      where: { isActive: true },
      select: { id: true, name: true, slug: true, groupId: true, parentId: true },
    });
    const bySlug = new Map(taxonomy.map((s) => [s.slug, s.id]));
    const idOf = (slug: string) => bySlug.get(slug) ?? slug;

    const jobs: Array<{ jobId: string; requirements: JobSkillInput[] }> = [
      {
        jobId: 'j-fullstack',
        requirements: [
          { skillId: idOf('typescript'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('react'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('nestjs'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('postgresql'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('docker'), requirementType: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
        ],
      },
      {
        jobId: 'j-frontend',
        requirements: [
          { skillId: idOf('javascript'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('react'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('typescript'), requirementType: SkillRequirementType.NICE_TO_HAVE, minLevel: 2 },
          { skillId: idOf('git'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
        ],
      },
      {
        jobId: 'j-java',
        requirements: [
          { skillId: idOf('java'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('spring-boot'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('mysql'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('git'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
        ],
      },
      {
        jobId: 'j-ai',
        requirements: [
          { skillId: idOf('python'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('fastapi'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('postgresql'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('docker'), requirementType: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
        ],
      },
      {
        jobId: 'j-qa',
        requirements: [
          { skillId: idOf('unit-testing'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('javascript'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('sql'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          { skillId: idOf('git'), requirementType: SkillRequirementType.MUST_HAVE, minLevel: 1 },
        ],
      },
    ];

    const students: Array<{ skills: StudentSkillInput[]; gt: Record<string, number> }> = [
      {
        skills: [
          { skillId: idOf('typescript'), level: ProficiencyLevel.PROJECT },
          { skillId: idOf('nextjs'), level: ProficiencyLevel.PROJECT },
          { skillId: idOf('expressjs'), level: ProficiencyLevel.PROJECT },
          { skillId: idOf('mysql'), level: ProficiencyLevel.PROJECT },
          { skillId: idOf('git'), level: ProficiencyLevel.PROJECT },
        ],
        gt: { 'j-fullstack': 3, 'j-frontend': 3, 'j-qa': 2, 'j-java': 1, 'j-ai': 0 },
      },
      {
        skills: [
          { skillId: idOf('java'), level: ProficiencyLevel.PROFICIENT },
          { skillId: idOf('spring-boot'), level: ProficiencyLevel.PROJECT },
          { skillId: idOf('sql'), level: ProficiencyLevel.PROJECT },
          { skillId: idOf('git'), level: ProficiencyLevel.PROJECT },
        ],
        gt: { 'j-java': 3, 'j-qa': 2, 'j-fullstack': 1, 'j-ai': 1, 'j-frontend': 0 },
      },
      {
        skills: [
          { skillId: idOf('python'), level: ProficiencyLevel.PROFICIENT },
          { skillId: idOf('fastapi'), level: ProficiencyLevel.PROJECT },
          { skillId: idOf('sql'), level: ProficiencyLevel.PROJECT },
          { skillId: idOf('docker'), level: ProficiencyLevel.BASIC },
          { skillId: idOf('git'), level: ProficiencyLevel.PROJECT },
        ],
        gt: { 'j-ai': 3, 'j-qa': 2, 'j-java': 1, 'j-fullstack': 1, 'j-frontend': 0 },
      },
      {
        skills: [
          { skillId: idOf('unit-testing'), level: ProficiencyLevel.PROJECT },
          { skillId: idOf('typescript'), level: ProficiencyLevel.PROJECT },
          { skillId: idOf('postgresql'), level: ProficiencyLevel.PROJECT },
          { skillId: idOf('git'), level: ProficiencyLevel.PROJECT },
        ],
        gt: { 'j-qa': 3, 'j-frontend': 2, 'j-fullstack': 2, 'j-ai': 1, 'j-java': 0 },
      },
    ];

    const runCase = (label: string, options: MatchOptions) => {
      let totalP3 = 0;
      let totalNdcg3 = 0;
      const start = performance.now();
      const iterations = 50;

      for (let i = 0; i < iterations; i++) {
        for (const sv of students) {
          const ranked = rankJobsForStudent(sv.skills, jobs, taxonomy, options);
          if (i === 0) {
            const top3 = ranked.slice(0, 3).map((r) => r.jobId);
            totalP3 += top3.filter((id) => (sv.gt[id] ?? 0) >= 2).length / 3;
            const dcg = top3.reduce(
              (acc, id, idx) =>
                acc + (Math.pow(2, sv.gt[id] ?? 0) - 1) / Math.log2(idx + 2),
              0,
            );
            const idcg = Object.values(sv.gt)
              .sort((a, b) => b - a)
              .slice(0, 3)
              .reduce(
                (acc, rel, idx) => acc + (Math.pow(2, rel) - 1) / Math.log2(idx + 2),
                0,
              );
            totalNdcg3 += idcg > 0 ? dcg / idcg : 0;
          }
        }
      }

      const elapsed = performance.now() - start;
      return {
        label,
        precisionAt3: Number(((totalP3 / students.length) * 100).toFixed(1)),
        ndcgAt3: Number((totalNdcg3 / students.length).toFixed(3)),
        avgLatencyMs: Number((elapsed / (iterations * students.length)).toFixed(4)),
      };
    };

    return [
      runCase('Baseline (Không trọng số, Không Taxonomy, Không Level)', {
        mustHaveWeight: 1.0,
        niceToHaveWeight: 1.0,
        enableTaxonomy: false,
        enableLevelWeighting: false,
      }),
      runCase('Weighted + Level (Không Taxonomy)', {
        mustHaveWeight: 2.0,
        niceToHaveWeight: 1.0,
        enableTaxonomy: false,
        enableLevelWeighting: true,
      }),
      runCase('Đề xuất (Weighted + Level + Taxonomy)', {
        mustHaveWeight: 2.0,
        niceToHaveWeight: 1.0,
        enableTaxonomy: true,
        enableLevelWeighting: true,
      }),
    ];
  }
}
