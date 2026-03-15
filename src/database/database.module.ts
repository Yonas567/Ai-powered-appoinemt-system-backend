import { Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { PRISMA_CLIENT } from './database.constants';
import { PrismaClient } from '@prisma/client';
import { AuthSeeder } from './auth.seeder';

@Module({
  providers: [
    {
      provide: PRISMA_CLIENT,
      useFactory: () => new PrismaClient(),
    },
    {
      inject: [PRISMA_CLIENT],
      provide: DatabaseService,
      useFactory: (prisma: PrismaClient) => new DatabaseService(prisma),
    },
    AuthSeeder,
  ],
  exports: [DatabaseService, PRISMA_CLIENT],
})
export class DatabaseModule {}
