import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import * as nodemailer from 'nodemailer';
import { SendMailArgs } from './mail.types';
import { ConfigService } from '@nestjs/config';
import { Injectable, Logger } from '@nestjs/common';
import {
  MAIL_HOST,
  MAIL_PASS,
  MAIL_PORT,
  MAIL_USER,
} from 'src/config/env-tokens';
import { MAIL_QUEUE } from './mail.constants';

@Injectable()
@Processor(MAIL_QUEUE)
export class MailConsumer extends WorkerHost {
  private transport: any;
  private readonly logger = new Logger(MailConsumer.name);

  constructor(private readonly configService: ConfigService) {
    super();

    const transportHost = this.configService.get(MAIL_HOST);
    const transportPort = this.configService.get(MAIL_PORT);
    const transportUser = this.configService.get(MAIL_USER);
    const transportPass = this.configService.get(MAIL_PASS);

    if (!transportHost || !transportPort || !transportUser || !transportPass) {
      this.logger.error(`Mail provider credentials are required`);
      process.exit(1);
    }

    this.transport = nodemailer.createTransport({
      host: transportHost,
      port: parseInt(transportPort),
      auth: {
        user: transportUser,
        pass: transportPass,
      },
    });
  }

  async process(job: Job<SendMailArgs>) {
    try {
      const mailResponse = await this.transport.sendMail({
        from: job.data.from,
        to: job.data.to,
        subject: job.data.subject,
        text: job.data.text,
        html: job.data.html,
      });

      this.logger.verbose(mailResponse);
    } catch (error) {
      this.logger.error(error);
    }
  }
}
