import {
  Body,
  Controller,
  Delete,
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
  upsertStudentProfileSchema,
  type UpsertStudentProfileInput,
} from '@repo/shared';
import {
  CurrentUser,
  type AuthUser,
} from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { StudentsService } from './students.service.js';

@ApiTags('Students')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.STUDENT)
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get('me/profile')
  getMyProfile(@CurrentUser() user: AuthUser) {
    return this.studentsService.getMyProfile(user.id);
  }

  @Put('me/profile')
  upsertMyProfile(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(upsertStudentProfileSchema))
    body: UpsertStudentProfileInput,
  ) {
    return this.studentsService.upsertMyProfile(user.id, body);
  }

  @Get('me/recommendations')
  getRecommendedJobs(
    @CurrentUser() user: AuthUser,
    @Query('roleCategory') roleCategory?: string,
  ) {
    return this.studentsService.getRecommendedJobs(user.id, roleCategory);
  }

  @Get('me/jobs/:jobId/match')
  getJobMatchDetail(
    @CurrentUser() user: AuthUser,
    @Param('jobId') jobId: string,
  ) {
    return this.studentsService.getJobMatchDetail(user.id, jobId);
  }

  @Get('me/saved-jobs')
  listSavedJobs(@CurrentUser() user: AuthUser) {
    return this.studentsService.listSavedJobs(user.id);
  }

  @Post('me/saved-jobs/:jobId')
  saveJob(@CurrentUser() user: AuthUser, @Param('jobId') jobId: string) {
    return this.studentsService.saveJob(user.id, jobId);
  }

  @Delete('me/saved-jobs/:jobId')
  unsaveJob(@CurrentUser() user: AuthUser, @Param('jobId') jobId: string) {
    return this.studentsService.unsaveJob(user.id, jobId);
  }
}
