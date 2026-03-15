import { ApiProperty } from '@nestjs/swagger';
import { Matches, ValidateNested } from 'class-validator';
import { Transform, Type } from 'class-transformer';

const transformTime = ({ value }: { value: unknown }) =>
  typeof value === 'string'
    ? value.trim().replace(/\s+/g, ' ').toUpperCase()
    : value;

class BusinessDay {
  @ApiProperty({ example: '9 AM' })
  @Transform(transformTime)
  @Matches(/^((0?[1-9]|1[0-2])(:[0-5][0-9])?\s(AM|PM)|CLOSED)$/i, {
    message: 'Time must be in the format "9 AM" or "5:30 AM" or "CLOSED"',
  })
  open: string;

  @ApiProperty({ example: '5:30 PM' })
  @Matches(/^((0?[1-9]|1[0-2])(:[0-5][0-9])?\s(AM|PM)|CLOSED)$/i, {
    message: 'Time must be in the format "9 AM" or "5:30 AM" or "CLOSED"',
  })
  close: string;
}

export class BusinessHoursDto {
  @Type(() => BusinessDay)
  @ValidateNested()
  mon: BusinessDay;

  @Type(() => BusinessDay)
  @ValidateNested()
  tue: BusinessDay;

  @Type(() => BusinessDay)
  @ValidateNested()
  wed: BusinessDay;

  @Type(() => BusinessDay)
  @ValidateNested()
  thu: BusinessDay;

  @Type(() => BusinessDay)
  @ValidateNested()
  fri: BusinessDay;

  @Type(() => BusinessDay)
  @ValidateNested()
  sat: BusinessDay;

  @Type(() => BusinessDay)
  @ValidateNested()
  sun: BusinessDay;
}

export function fromBusinessHoursDtoToJSON(
  businessHoursDto?: BusinessHoursDto,
) {
  return {
    mon: { ...businessHoursDto?.mon },
    tue: { ...businessHoursDto?.tue },
    wed: { ...businessHoursDto?.wed },
    thu: { ...businessHoursDto?.thu },
    fri: { ...businessHoursDto?.fri },
    sat: { ...businessHoursDto?.sat },
    sun: { ...businessHoursDto?.sun },
  };
}
