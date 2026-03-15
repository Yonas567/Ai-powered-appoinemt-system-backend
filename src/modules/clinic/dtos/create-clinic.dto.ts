import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsObject,
  IsOptional,
  IsString,
  IsTimeZone,
  Matches,
} from 'class-validator';

export class CreateClinicDto {
  @ApiProperty({ example: 'Acme' })
  @Matches(/^[a-zA-Z0-9 ]+$/, {
    message: 'Clinic name must be alphanumeric (letters, numbers, spaces only)',
  })
  name: string;

  @ApiPropertyOptional({ example: 'America/New_York' })
  @IsString()
  @IsOptional()
  @IsTimeZone()
  timezone?: string;

  @ApiPropertyOptional({ example: { notifications: 'off' } })
  @IsObject()
  @IsOptional()
  settings?: Record<string, any>;
}
