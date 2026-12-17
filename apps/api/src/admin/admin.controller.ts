import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  UserRole,
  updateJobStatusSchema,
  type JobStatus,
} from '@repo/shared';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { AdminService } from './admin.service.js';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('evaluation')
  runEvaluationBenchmark() {
    return this.adminService.runEvaluationBenchmark();
  }

  @Get('companies')
  listCompanies() {
    return this.adminService.listCompanies();
  }

  @Patch('companies/:id/verify')
  verifyCompany(
    @Param('id') id: string,
    @Body() body: { isVerified: boolean },
  ) {
    return this.adminService.verifyCompany(id, Boolean(body.isVerified));
  }

  @Get('jobs/pending')
  listPendingJobs() {
    return this.adminService.listPendingJobs();
  }

  @Patch('jobs/:id/review')
  reviewJob(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateJobStatusSchema))
    body: { status: JobStatus },
  ) {
    return this.adminService.reviewJob(id, body.status);
  }
}
