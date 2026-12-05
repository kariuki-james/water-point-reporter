import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Role } from '../generated/prisma/client';

export interface AuthenticatedUser {
  userId: number;
  email: string;
  role: Role;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser => {
    const request = context
      .switchToHttp()
      .getRequest<{ user: AuthenticatedUser }>();

    return request.user;
  },
);
