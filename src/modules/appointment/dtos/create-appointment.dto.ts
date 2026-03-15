import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { AppointmentStatus, PatientType, Source } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({
    example: '2025-02-01',
    type: String,
    format: 'date',
    description: 'Appointment date',
  })
  @Type(() => Date)
  @IsDate()
  appointmentDate: Date;

  @ApiProperty({
    example: '09:30:00',
    type: String,
    format: 'time',
    description: 'Appointment start time',
  })
  @Type(() => Date)
  @IsDate()
  appointmentTime: Date;

  @ApiProperty({ example: 30, description: 'Duration in minutes' })
  @IsInt()
  @Min(1)
  durationMinutes: number;

  @ApiProperty({ example: 'Annual physical exam' })
  @IsString()
  @IsNotEmpty()
  reasonForVisit: string;

  @ApiProperty({ enum: PatientType, example: PatientType.Insured })
  @IsEnum(PatientType)
  patientType: PatientType;

  @ApiPropertyOptional({
    enum: AppointmentStatus,
    default: AppointmentStatus.PendingApproval,
    example: AppointmentStatus.PendingApproval,
  })
  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;

  @ApiProperty({ enum: Source, example: Source.Facebook })
  @IsEnum(Source)
  source: Source;

  @ApiPropertyOptional({
    example: false,
    default: false,
    description: 'Whether insurance has been verified',
  })
  @IsOptional()
  @IsBoolean()
  insuranceVerified?: boolean;

  @ApiPropertyOptional({
    example: 'Patient requested morning appointment',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    format: 'uuid',
    description: 'Patient ID',
    example: '166847c3-6938-4b52-952c-fc425733ab31',
  })
  @IsUUID()
  patientId: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Provider ID',
    example: '166847c3-6938-4b52-952c-fc425733ab31',
  })
  @IsOptional()
  @IsUUID()
  providerId?: string;
}

export class CreateAppointmentWithPatientDto extends OmitType(
  CreateAppointmentDto,
  ['patientId'],
) {
  @ApiProperty({
    example: '166847c3-6938-4b52-952c-fc425733ab31',
  })
  @IsUUID()
  locationId: string;
}
