import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  UserRole,
  upsertCompanyProfileSchema,
  type UpsertCompanyProfileInput,
} from '@repo/shared';
import {
  CurrentUser,
  type AuthUser,
} from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { CompaniesService } from './companies.service.js';

@ApiTags('Companies')
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMPANY)
  @Get('me/profile')
  getMyProfile(@CurrentUser() user: AuthUser) {
    return this.companiesService.getMyProfile(user.id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMPANY)
  @Put('me/profile')
  upsertMyProfile(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(upsertCompanyProfileSchema))
    body: UpsertCompanyProfileInput,
  ) {
    return this.companiesService.upsertMyProfile(user.id, body);
  }

  @Get(':id')
  getPublicProfile(@Param('id') id: string) {
    return this.companiesService.getPublicProfile(id);
  }
}
