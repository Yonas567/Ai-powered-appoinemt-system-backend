// create-practitioner.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Gender, Status } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  ArrayNotEmpty,
  ValidateNested,
} from 'class-validator';
import { BusinessHoursDto } from 'src/common/dtos/business-hours.dto';

class ProviderLocation {
  @ApiProperty({ example: '9ab41a6d-7e0a-4739-a1f6-334db1c8d25f' })
  @IsUUID()
  locationId: string;

  @ApiProperty({ type: BusinessHoursDto })
  @Type(() => BusinessHoursDto)
  @ValidateNested()
  workingHours: BusinessHoursDto;
}

class ProviderVisitType {
  @ApiProperty({ example: '166847c3-6938-4b52-952c-fc425733ab31' })
  visitTypeId: string;
}

export class CreateProviderDto {
  @ApiProperty({ example: 'Dr. Jane Doe' })
  @IsString()
  fullName: string;

  @ApiProperty({ example: 'MD' })
  @IsString()
  title: string;

  @ApiProperty({ enum: Status, example: Status.Active })
  @IsEnum(Status)
  status: Status;

  @ApiProperty({ enum: Gender })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ example: 'Cardiology' })
  @IsString()
  specialty: string;

  @ApiPropertyOptional({
    example: 'Graduated from Harvard and practiced medicine for 8+ years',
  })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({
    type: [String],
    example: ['English', 'Spanish'],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  languages: string[];

  @ApiPropertyOptional({ example: '9fcf3a88-5832-45aa-8f16-2a074497d7a4' })
  @IsUUID()
  @IsOptional()
  imageId?: string;

  @ApiProperty({ example: 'b2973aa5-b421-4528-8901-ce1055502756' })
  @IsUUID()
  clinicId: string;

  @ApiProperty({ type: [ProviderLocation] })
  @IsArray()
  @Type(() => ProviderLocation)
  @ValidateNested({ each: true })
  providerLocations: ProviderLocation[];

  @ApiProperty({ type: [ProviderVisitType] })
  @IsArray()
  @Type(() => ProviderVisitType)
  @ValidateNested({ each: true })
  providerVisitTypes: ProviderVisitType[];
}
