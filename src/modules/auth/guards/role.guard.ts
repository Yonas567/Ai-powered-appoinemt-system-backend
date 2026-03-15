import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request } from 'express';
import { Reflector } from '@nestjs/core';
import { ROLE_ROUTE_TOKEN } from '../decorators/role.decorator';
import { UserRole } from '@prisma/client';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    const requiredRoles = this.reflector.get<UserRole[]>(
      ROLE_ROUTE_TOKEN,
      context.getHandler(),
    );

    if (!requiredRoles) {
      return true;
    }

    if (requiredRoles.includes(request.user?.role)) return true;

    return false;
  }
}
