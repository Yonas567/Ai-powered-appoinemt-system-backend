import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NODE_ENV } from 'src/config/env-tokens';
import { faker } from '@faker-js/faker';
import { UserRole } from '@prisma/client';

@Injectable()
export class AuthSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger();

  constructor(
    private readonly db: TransactionHost<TransactionalAdapterPrisma>,
    private readonly configService: ConfigService,
  ) {}

  async onApplicationBootstrap() {
    if (this.configService.get(NODE_ENV) === 'develop') {
      await this.seedUsersWithClinics();
    }
  }

  async seedUsersWithClinics() {
    const existingClinics = await this.db.tx.clinic.findMany({
      include: { users: true },
    });

    if (existingClinics.length >= 20) {
      this.logger.verbose('Demo clinics already found');
      return;
    }

    const clinics = Array.from({ length: 10 }).map(() => {
      const clinicName = faker.company.name();
      const slug = faker.helpers.slugify(clinicName);

      const userName = faker.person.fullName();
      const email = faker.internet.email({
        lastName: userName.split(' ')[userName.split(' ').length - 1],
        provider: 'careos.seed.develop',
      });

      const staff = Array.from({ length: 2 }).map(() => {
        const staffName = faker.person.fullName();
        const staffEmail = faker.internet.email({
          lastName: userName.split(' ')[staffName.split(' ').length - 1],
          provider: 'careos.seed.develop',
        });

        return {
          fullName: staffName,
          email: staffEmail,
          role: UserRole.STAFF,
          isVerified: true,
        };
      });

      const providers = Array.from({ length: 5 }).map(() => {
        const providerName = faker.person.fullName();
        const providerEmail = faker.internet.email({
          lastName: userName.split(' ')[providerName.split(' ').length - 1],
          provider: 'careos.seed.develop',
        });

        return {
          fullName: providerName,
          email: providerEmail,
          role: UserRole.STAFF,
          isVerified: true,
        };
      });

      return {
        name: clinicName,
        slug,
        users: [
          {
            fullName: userName,
            email,
            role: UserRole.ADMIN,
            isVerified: true,
          },
          ...staff,
          ...providers,
        ],
      };
    });

    this.logger.verbose(`Creating mock clinics`);

    for (const clinic of clinics) {
      await this.db.tx.clinic.create({
        data: {
          name: clinic.name,
          slug: clinic.slug,
          users: {
            createMany: {
              data: clinic.users.map((user) => ({
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
              })),
            },
          },
        },
      });
    }
  }
}
