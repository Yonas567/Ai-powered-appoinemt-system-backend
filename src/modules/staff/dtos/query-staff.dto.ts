import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class QueryStaffDto {
  @ApiProperty({ example: '23fccdb6-1e6b-46f5-a978-2a46408398f2' })
  @IsUUID()
  @IsOptional()
  locationId?: string;
}
