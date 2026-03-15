import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsObject, IsOptional, ValidateNested } from 'class-validator';
import { BusinessHoursDto } from 'src/common/dtos/business-hours.dto';

export class SetWorkingHoursDto {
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
}
