import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  UserRole,
  upsertSkillSchema,
  type UpsertSkillInput,
} from '@repo/shared';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { SkillsService } from './skills.service.js';

@ApiTags('Skills')
@Controller('skills')
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) {}

  @Get('taxonomy')
  listTaxonomy(@Query('includeInactive') includeInactive?: string) {
    return this.skillsService.listGroupsWithSkills(includeInactive === 'true');
  }

  @Post('extract')
  extractSkills(@Body() body: { text?: string }) {
    return this.skillsService.extractFromText(body.text ?? '');
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  createSkill(
    @Body(new ZodValidationPipe(upsertSkillSchema)) body: UpsertSkillInput,
  ) {
    return this.skillsService.createSkill(body);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Put(':id')
  updateSkill(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(upsertSkillSchema)) body: UpsertSkillInput,
  ) {
    return this.skillsService.updateSkill(id, body);
  }
}
