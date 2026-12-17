import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module.js';
import { ApplicationsModule } from './applications/applications.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CompaniesModule } from './companies/companies.module.js';
import { JobsModule } from './jobs/jobs.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { SkillsModule } from './skills/skills.module.js';
import { StudentsModule } from './students/students.module.js';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    SkillsModule,
    StudentsModule,
    CompaniesModule,
    JobsModule,
    ApplicationsModule,
    AdminModule,
  ],
})
export class AppModule {}
