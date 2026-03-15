import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
} from 'class-validator';

type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

const days: Record<Day, Day> = {
  Mon: 'Mon',
  Tue: 'Tue',
  Wed: 'Wed',
  Thu: 'Thu',
  Fri: 'Fri',
  Sat: 'Sat',
  Sun: 'Sun',
};

export class CreateAfterHoursDto {
  @ApiProperty({
    enum: days,
    example: days.Fri,
  })
  @IsEnum(days)
  days: Day[];

  @ApiProperty({ example: new Date() })
  @Transform(({ value }) => new Date(value))
  @IsDate()
  startTime: Date;

  @ApiProperty({ example: 45 })
  @IsPositive()
  duration: number;

  @ApiProperty({ example: '53677d52-397b-4b64-80ea-c13d00c296e8' })
  @IsUUID()
  providerId: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ example: 'Consulting patients on the night shift' })
  reason?: string;
}
