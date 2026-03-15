import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { SendMailArgs } from './mail.types';
import { InjectQueue } from '@nestjs/bullmq';
import { MAIL_QUEUE } from './mail.constants';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(@InjectQueue(MAIL_QUEUE) private mailQueue: Queue) {}

  async sendMail({ from, to, subject, text, html }: SendMailArgs) {
    await this.mailQueue.add('send-mail', {
      from,
      to,
      subject,
      text,
      html,
    });
  }
}
