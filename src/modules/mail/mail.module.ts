import { Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { BullModule } from '@nestjs/bullmq';
import { MailConsumer } from './mail.consumer';
import { MAIL_QUEUE } from './mail.constants';

@Module({
  imports: [
    // Todo: figure out a way to make async registration work
    BullModule.registerQueue({ name: MAIL_QUEUE, connection: { db: 4 } }),
    // BullModule.registerQueueAsync({
    //   imports: [ConfigModule],
    //   inject: [ConfigService],
    //   useFactory: (configService) => ({
    //     name: MAIL_QUEUE,
    //     connection: {
    //       db: Number(configService.get(REDIS_MAIL_DB)),
    //     },
    //   }),
    // }),
  ],
  providers: [MailService, MailConsumer],
  exports: [MailService],
})
export class MailModule {}
