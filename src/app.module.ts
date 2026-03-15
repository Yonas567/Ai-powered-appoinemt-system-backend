import { ClsPluginTransactional } from '@nestjs-cls/transactional';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ClsModule } from 'nestjs-cls';
import { DatabaseModule } from './database/database.module';
import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import { PRISMA_CLIENT } from './database/database.constants';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { JwtGuard } from './modules/auth/guards/jwt.guard';
import { MailModule } from './modules/mail/mail.module';
import { GlobalExceptionFilter } from './filters/global-exception.filter';
import { LoggerMiddleware } from './middlewares/logger.middleware';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PaymentModule } from './modules/payment/payment.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bullmq';
import {
  REDIS_HOST,
  REDIS_PASSWORD,
  REDIS_PORT,
  REDIS_USERNAME,
} from './config/env-tokens';
import { FeaturesModule } from './features.module';
import { VoiceAgentModule } from './modules/voice-agent/voice-agent.module';

const TransactionalDatabaseModule = ClsModule.forRoot({
  plugins: [
    new ClsPluginTransactional({
      imports: [DatabaseModule],
      adapter: new TransactionalAdapterPrisma({
        prismaInjectionToken: PRISMA_CLIENT,
      }),
    }),
  ],
});

@Module({
  imports: [
    ConfigModule.forRoot({ cache: true, isGlobal: true }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService) => ({
        connection: {
          host: configService.get(REDIS_HOST),
          port: Number(configService.get(REDIS_PORT)),
          username: configService.get(REDIS_USERNAME),
          password: configService.get(REDIS_PASSWORD),
        },
      }),
    }),
    ThrottlerModule.forRoot({
      // Todo: update this to practical limits at global level
      throttlers: [{ ttl: 1000, limit: 10 }],
    }),
    TransactionalDatabaseModule,
    MailModule,
    PaymentModule,
    VoiceAgentModule,
    FeaturesModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtGuard,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
