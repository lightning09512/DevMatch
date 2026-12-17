import { Injectable, NotFoundException } from '@nestjs/common';
import { JobStatus, type UpsertCompanyProfileInput } from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CompaniesService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublicProfile(id: string) {
    const company = await this.prisma.client.companyProfile.findUnique({
      where: { id },
      include: {
        jobs: {
          where: { status: JobStatus.OPEN },
          orderBy: { createdAt: 'desc' },
          include: {
            skills: {
              include: {
                skill: { select: { id: true, name: true, slug: true } },
              },
            },
          },
        },
      },
    });
    if (!company) {
      throw new NotFoundException('Không tìm thấy thông tin doanh nghiệp');
    }
    return company;
  }

  async getMyProfile(userId: string) {
    const profile = await this.prisma.client.companyProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new NotFoundException('Doanh nghiệp chưa thiết lập hồ sơ');
    }
    return profile;
  }

  async upsertMyProfile(userId: string, input: UpsertCompanyProfileInput) {
    return this.prisma.client.companyProfile.upsert({
      where: { userId },
      update: {
        companyName: input.companyName,
        taxCode: input.taxCode ?? null,
        website: input.website || null,
        address: input.address,
        size: input.size ?? null,
        description: input.description ?? null,
      },
      create: {
        userId,
        companyName: input.companyName,
        taxCode: input.taxCode ?? null,
        website: input.website || null,
        address: input.address,
        size: input.size ?? null,
        description: input.description ?? null,
      },
    });
  }
}
