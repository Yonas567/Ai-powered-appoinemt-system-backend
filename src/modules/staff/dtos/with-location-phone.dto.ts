import { ApiProperty } from '@nestjs/swagger';
import { IsPhoneNumber } from 'class-validator';

export class WithLocationPhoneDto {
  @ApiProperty({ example: '+13035550123' })
  @IsPhoneNumber()
  phoneNumber: string;
}
