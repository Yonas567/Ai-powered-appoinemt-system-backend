import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsObject,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsTimeZone,
  Matches,
  ValidateNested,
} from 'class-validator';
import { BusinessHoursDto } from 'src/common/dtos/business-hours.dto';

export class CreateLocationDto {
  @ApiProperty({ example: 'Acme' })
  @Matches(/^[a-zA-Z0-9 ]+$/, {
    message:
      'location name must be alphanumeric (letters, numbers, spaces only)',
  })
  name: string;

  @ApiProperty({ example: '+190022938200' })
  @IsPhoneNumber()
  phone: string;

  @ApiPropertyOptional({ example: 'newlocation@careos.com' })
  @IsEmail()
  @IsOptional()
  email: string;

  @ApiPropertyOptional({ example: 'America/New_York' })
  @IsString()
  @IsOptional()
  @IsTimeZone()
  timezone?: string;

  @ApiPropertyOptional({ type: BusinessHoursDto })
  @IsOptional()
  @Type(() => BusinessHoursDto)
  @ValidateNested()
  businessHours?: BusinessHoursDto;

  @ApiPropertyOptional({
    example: {
      bufferTime: 2, // in hours
      lastPatientBeforeLunch: 30, // in minutes
      lastPatientBeforeClose: 30, // in minutes
    },
  })
  @IsOptional()
  @IsObject()
  schedulingRules: Record<string, string | number>;

  @ApiPropertyOptional({
    example: {
      state: 'California',
      city: 'Sacramento',
      zip: '11234',
      streetAddress: '12 Coconut Avenue',
    },
  })
  @IsOptional()
  @IsObject()
  address: Record<string, string | number>;

  @ApiProperty({ example: true })
  @IsBoolean()
  isPrimary: boolean;
}
