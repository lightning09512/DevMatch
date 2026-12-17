import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  UserRole,
  createApplicationSchema,
  updateApplicationStatusSchema,
  type ApplicationStatus,
  type CreateApplicationInput,
} from '@repo/shared';
import {
  CurrentUser,
  type AuthUser,
} from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { ApplicationsService } from './applications.service.js';

@ApiTags('Applications')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Roles(UserRole.STUDENT)
  @Post()
  apply(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createApplicationSchema))
    body: CreateApplicationInput,
  ) {
    return this.applicationsService.apply(user.id, body);
  }

  @Roles(UserRole.STUDENT)
  @Get('mine')
  listMine(@CurrentUser() user: AuthUser) {
    return this.applicationsService.listMyApplications(user.id);
  }

  @Roles(UserRole.COMPANY)
  @Get('job/:jobId')
  listForJob(@CurrentUser() user: AuthUser, @Param('jobId') jobId: string) {
    return this.applicationsService.listJobApplicationsForCompany(user.id, jobId);
  }

  @Roles(UserRole.COMPANY)
  @Patch(':id/status')
  updateStatus(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updateApplicationStatusSchema))
    body: { status: ApplicationStatus },
  ) {
    return this.applicationsService.updateStatusByCompany(
      user.id,
      id,
      body.status,
    );
  }
}
