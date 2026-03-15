import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { IsEmail, IsEnum, IsString } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'johndoe@email.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'John Doe Smith' })
  @IsString()
  fullName: string;

  @ApiProperty({ example: UserRole.STAFF })
  @IsEnum([UserRole.MANAGER, UserRole.STAFF])
  role: UserRole;
}
