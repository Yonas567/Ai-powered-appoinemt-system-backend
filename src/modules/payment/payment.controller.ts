import {
  Body,
  Controller,
  Get,
  Post,
  RawBodyRequest,
  Req,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { Public } from '../auth/decorators/public.decorator';
import { CreatePaymentDto } from './dtos/create-payment.dto';
import { GetStripeSignature } from './decorators/signature.decorator';
import { Request } from 'express';
import { GetUser } from '../auth/decorators/user.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Public()
  @Get('prices')
  getProducts() {
    return this.paymentService.getPaymentProducts();
  }

  @Post('subscribe')
  subscribe(
    @Body() createPaymentDto: CreatePaymentDto,
    @GetUser('clinicId') clinicId: string,
  ) {
    return this.paymentService.checkoutPayment(createPaymentDto, clinicId);
  }

  @Public()
  @Post('verification-webhook')
  verificationWebhook(
    @Req() request: RawBodyRequest<Request>,
    @GetStripeSignature() signature: string,
  ) {
    return this.paymentService.verificationWebhook(request, signature);
  }
}
