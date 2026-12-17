import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  UserRole,
  createJobSchema,
  matchPreviewSchema,
  updateJobStatusSchema,
  type CreateJobInput,
  type JobStatus,
  type MatchPreviewInput,
} from '@repo/shared';
import {
  CurrentUser,
  type AuthUser,
} from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { JobsService } from './jobs.service.js';

@ApiTags('Jobs')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Get()
  listOpenJobs(@Query('roleCategory') roleCategory?: string) {
    return this.jobsService.listOpenJobs(roleCategory);
  }

  @Post('match-preview')
  matchPreview(
    @Body(new ZodValidationPipe(matchPreviewSchema)) body: MatchPreviewInput,
  ) {
    return this.jobsService.matchPreview(body);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMPANY)
  @Get('company/mine')
  listCompanyJobs(@CurrentUser() user: AuthUser) {
    return this.jobsService.listCompanyJobs(user.id);
  }

  @Get(':id')
  getJobById(@Param('id') id: string) {
    return this.jobsService.getJobById(id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMPANY)
  @Post()
  createJob(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createJobSchema)) body: CreateJobInput,
  ) {
    return this.jobsService.createJob(user.id, body);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMPANY)
  @Patch(':id/status')
  updateJobStatus(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateJobStatusSchema))
    body: { status: JobStatus },
  ) {
    return this.jobsService.updateJobStatusByCompany(user.id, id, body.status);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMPANY)
  @Get(':id/recommended-candidates')
  getRecommendedCandidates(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
  ) {
    return this.jobsService.getRecommendedCandidates(user.id, id);
  }
}
