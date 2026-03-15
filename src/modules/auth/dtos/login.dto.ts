import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'johndoe@email.com',
  })
  @IsEmail()
  email: string;
}
