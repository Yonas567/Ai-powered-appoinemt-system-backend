import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Status, PatientType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsPhoneNumber,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { CreateAppointmentWithPatientDto } from 'src/modules/appointment/dtos/create-appointment.dto';

export class CreatePatientDto {
  @ApiProperty({ example: 'John' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({
    example: '1990-01-01',
    type: String,
    format: 'date',
  })
  @Type(() => Date)
  @IsDate()
  dateOfBirth: Date;

  @ApiProperty({ example: '+14155552671' })
  @IsPhoneNumber()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiPropertyOptional({ example: 'john.doe@email.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Patient address stored as JSON',
    example: {
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      zip: '10001',
    },
  })
  @IsOptional()
  @IsObject()
  address?: Record<string, any>;

  @ApiProperty({ enum: PatientType })
  @IsEnum(PatientType)
  patientType: PatientType;

  @ApiPropertyOptional({ example: 'Blue Cross Blue Shield' })
  @IsOptional()
  @IsString()
  insuranceName?: string;

  @ApiPropertyOptional({ example: 'ABC123456789' })
  @IsOptional()
  @IsString()
  insuranceMemberId?: string;

  @ApiPropertyOptional({ example: 'GRP987654' })
  @IsOptional()
  @IsString()
  insuranceGroupId?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/card-front.png' })
  @IsOptional()
  @IsString()
  insuranceCardFrontUrl?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/card-back.png' })
  @IsOptional()
  @IsString()
  insuranceCardBackUrl?: string;

  @ApiPropertyOptional({
    example: '2025-01-01T10:30:00.000Z',
    type: String,
    format: 'date-time',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  insuranceVerifiedAt?: Date;

  @ApiProperty({ enum: Status })
  @IsEnum(Status)
  status: Status;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  totalVisits?: number;

  @ApiPropertyOptional({
    example: '2025-01-15',
    type: String,
    format: 'date',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  lastVisitDate?: Date;
}

export class CreatePatientWithAppointmentDto extends CreatePatientDto {
  @ApiProperty({ type: CreateAppointmentWithPatientDto })
  @Type(() => CreateAppointmentWithPatientDto)
  @ValidateNested()
  appointment: CreateAppointmentWithPatientDto;
}
