import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UserRole } from '@repo/shared';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const request = ctx.switchToHttp().getRequest<{ user: AuthUser }>();
    return request.user;
  },
);
