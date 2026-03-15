import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { PUBLIC_ROUTE_TOKEN } from '../decorators/public.decorator';
import { RETELL_ROUTE_TOKEN } from '../decorators/retell.decorator';

@Injectable()
export class JwtGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.get<boolean>(
      PUBLIC_ROUTE_TOKEN,
      context.getHandler(),
    );

    if (isPublic) return true;

    const [isRetellHandler, isRetellController] = this.reflector.getAll<
      boolean[]
    >(RETELL_ROUTE_TOKEN, [context.getHandler(), context.getClass()]);

    if (isRetellHandler || isRetellController) return true;

    return super.canActivate(context);
  }
}
