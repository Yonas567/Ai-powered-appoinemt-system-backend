import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserAccessTokenPayload } from '../auth.types';
import { Request } from 'express';

export const GetUser = createParamDecorator(
  (
    data: keyof UserAccessTokenPayload | undefined = undefined,
    ctx: ExecutionContext,
  ) => {
    const request: Request & Record<string, any> = ctx
      .switchToHttp()
      .getRequest();
    const user: UserAccessTokenPayload | undefined = request.user;

    return data ? user?.[data] : user;
  },
);
