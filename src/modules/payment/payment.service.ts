import { Injectable, Logger, RawBodyRequest } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  APP_URL,
  PAYMENT_REDIRECT_ROUTE,
  STRIPE_CHECKOUT_VERIFICATION_SECRET,
  STRIPE_KEY,
} from 'src/config/env-tokens';
import Stripe from 'stripe';
import { CreatePaymentDto } from './dtos/create-payment.dto';
import { Request } from 'express';
import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);
  private stripe: Stripe;

  constructor(
    private readonly db: TransactionHost<TransactionalAdapterPrisma>,
    private readonly configService: ConfigService,
  ) {
    this.stripe = new Stripe(this.configService.get(STRIPE_KEY));
  }

  async createCustomer(name: string, clinicName: string) {
    const customer = await this.stripe.customers.create({
      name,
      business_name: clinicName,
    });

    return customer;
  }

  async checkoutPayment(createPaymentDto: CreatePaymentDto, clinicId: string) {
    const clinic = await this.db.tx.clinic.findUnique({
      where: { id: clinicId },
      select: { stripeCustomerId: true, slug: true },
    });

    // Todo: add a webhook to verify payments
    const session = await this.stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      success_url: `${this.configService.get(APP_URL)}/${this.configService.get(PAYMENT_REDIRECT_ROUTE)}`,
      customer: clinic.stripeCustomerId,
      client_reference_id: clinic.slug,
      line_items: [
        {
          price: createPaymentDto.priceId,
          quantity: 1,
        },
      ],
    });

    return {
      sessionUrl: session.url,
    };
  }

  async getPaymentProducts() {
    const prices = await this.stripe.prices.list({
      active: true,
      expand: ['data.product'],
    });

    return prices.data.map((price) => ({
      id: price.id,
      amount: price.unit_amount / 100,
      currency: price.currency,
      productName: price.product['name'],
      productDescription: price.product['description'],
      imageUrl: price.product['images'][0] ?? null,
    }));
  }

  async getCustomerCheckouts(customerId: string) {
    const checkouts = await this.stripe.checkout.sessions.list({
      customer: customerId,
      expand: [],
    });

    return checkouts;
  }

  async verificationWebhook(
    request: RawBodyRequest<Request>,
    signature: string,
  ) {
    const secret = this.configService.get(STRIPE_CHECKOUT_VERIFICATION_SECRET);

    const body = request.rawBody;

    const event = this.stripe.webhooks.constructEvent(body, signature, secret);

    console.log(event.type);

    const slug = event.data.object?.['client_reference_id'];
    const clientId = event.data.object?.['customer'];

    console.log(`\n\clientId: ${clientId}\n\n`);
    console.log(`\n\nslug: ${slug}\n\n`);

    const clinic = await this.db.tx.clinic.findUnique({
      where: { stripeCustomerId: clientId },
    });

    console.log(clinic);

    return { message: 'Done' };
  }
}
