import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const GetStripeSignature = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();

    return request?.['headers']?.['stripe-signature'];
  },
);
