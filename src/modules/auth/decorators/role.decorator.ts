import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@prisma/client';

export const ROLE_ROUTE_TOKEN = 'role';

export const Role = (...roles: UserRole[]) =>
  SetMetadata(ROLE_ROUTE_TOKEN, roles);
