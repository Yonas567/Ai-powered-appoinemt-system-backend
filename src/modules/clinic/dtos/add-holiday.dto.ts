import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDate, IsString, IsUUID } from 'class-validator';

export class AddHolidayDto {
  @ApiProperty({ example: 'Christmas', description: 'Holiday name' })
  @IsString()
  name: string;

  @ApiProperty({
    example: '2026-02-10T18:00:17.607Z',
    type: String,
    format: 'date',
    description: 'Holiday start date and time',
  })
  @Type(() => Date)
  @IsDate()
  startTime: Date;

  @ApiProperty({
    example: '2026-02-10T20:00:17.607Z',
    type: String,
    format: 'date',
    description: 'Holiday start date and time',
  })
  @Type(() => Date)
  @IsDate()
  endTime: Date;

  @ApiProperty({ example: false })
  @IsBoolean()
  isAllDay: boolean;

  @ApiProperty({ example: 'ece6c5eb-31fd-408b-957c-a7da56a055f3' })
  @IsUUID()
  locationId: string;
}

export function fromAddHolidayDtoToJSON(addHolidayDto: AddHolidayDto) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { locationId, ...rest } = addHolidayDto;
  return rest;
}
