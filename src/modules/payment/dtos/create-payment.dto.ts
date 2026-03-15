import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: 'price_16vvQ8RaGowtcq7cJXWEypTR' })
  @IsString()
  @IsNotEmpty()
  priceId: string;
}
