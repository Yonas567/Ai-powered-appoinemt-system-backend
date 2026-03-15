import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto';

@Injectable()
export class UserService {
  constructor(
    private readonly db: TransactionHost<TransactionalAdapterPrisma>,
  ) {}

  async createUser(createUserDto: CreateUserDto, clinicId: string) {
    const existingUser = await this.db.tx.user.findUnique({
      where: { email: createUserDto.email },
      select: {
        isVerified: true,
      },
    });

    if (existingUser?.isVerified) {
      throw new BadRequestException(`Email already in use`);
    }

    if (existingUser) {
      await this.db.tx.user.update({
        where: { email: createUserDto.email },
        data: {
          fullName: createUserDto.fullName,
          email: createUserDto.email,
          role: createUserDto.role,
          clinicId,
        },
      });

      return {
        message: 'User created successfully',
      };
    }

    await this.db.tx.user.create({
      data: {
        fullName: createUserDto.fullName,
        email: createUserDto.email,
        role: createUserDto.role,
        clinicId,
      },
    });

    return {
      message: 'User created successfully',
    };
  }

  async verifyUser(id: string) {
    await this.db.tx.user.update({ where: { id }, data: { isVerified: true } });
  }
}
