import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { UpsertSkillInput } from '@repo/shared';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class SkillsService {
  constructor(private readonly prisma: PrismaService) {}

  async listGroupsWithSkills(includeInactive = false) {
    return this.prisma.client.skillGroup.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        skills: {
          where: includeInactive ? undefined : { isActive: true },
          orderBy: { name: 'asc' },
          include: {
            parent: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });
  }

  async listAllNodes() {
    return this.prisma.client.skill.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        groupId: true,
        parentId: true,
      },
    });
  }

  async extractFromText(text: string) {
    const skills = await this.prisma.client.skill.findMany({
      where: { isActive: true },
      select: { id: true, name: true, slug: true, aliases: true },
    });

    const normalizedText = text.toLowerCase();
    const matched: Array<{
      skillId: string;
      name: string;
      matchedToken: string;
    }> = [];

    for (const skill of skills) {
      const tokens = [skill.name, ...skill.aliases];
      for (const token of tokens) {
        const clean = token.trim().toLowerCase();
        if (!clean) continue;
        const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pattern = new RegExp(`(^|[^a-z0-9_])${escaped}([^a-z0-9_]|$)`, 'i');
        if (pattern.test(normalizedText)) {
          matched.push({
            skillId: skill.id,
            name: skill.name,
            matchedToken: token,
          });
          break;
        }
      }
    }

    return matched;
  }

  async createSkill(input: UpsertSkillInput) {
    const existing = await this.prisma.client.skill.findFirst({
      where: { OR: [{ slug: input.slug }, { name: input.name }] },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException('Tên hoặc slug kỹ năng đã tồn tại');
    }

    return this.prisma.client.skill.create({
      data: {
        name: input.name,
        slug: input.slug,
        groupId: input.groupId,
        parentId: input.parentId ?? null,
        aliases: input.aliases,
        description: input.description ?? null,
        isActive: input.isActive,
      },
    });
  }

  async updateSkill(id: string, input: UpsertSkillInput) {
    const existing = await this.prisma.client.skill.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy kỹ năng');
    }

    return this.prisma.client.skill.update({
      where: { id },
      data: {
        name: input.name,
        slug: input.slug,
        groupId: input.groupId,
        parentId: input.parentId ?? null,
        aliases: input.aliases,
        description: input.description ?? null,
        isActive: input.isActive,
      },
    });
  }
}
