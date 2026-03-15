import { ApiProperty } from '@nestjs/swagger';
import { PatientType, Status, VisitTypeStatus } from '@prisma/client';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

export class CreateVisitTypeDto {
  @ApiProperty({ example: 'Initial Consultation' })
  @IsString()
  name: string;

  @ApiProperty({ example: 30, description: 'Duration in minutes' })
  @IsInt()
  @Min(1)
  newPatientDuration: number;

  @ApiProperty({ example: 20, description: 'Duration in minutes' })
  @IsInt()
  @Min(1)
  estPatientDuration: number;

  @ApiProperty({
    example: 150.123,
    description: 'Fee with up to 3 decimal places',
  })
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  newPatientFee: number;

  @ApiProperty({
    example: 100.5,
    description: 'Fee with up to 3 decimal places',
  })
  @IsNumber({ maxDecimalPlaces: 3 })
  @IsPositive()
  estPatientFee: number;

  @ApiProperty({ enum: Status, example: Status.Active })
  @IsEnum(Status)
  status: Status;

  @ApiProperty({ enum: VisitTypeStatus, example: VisitTypeStatus.Deferred })
  @IsEnum(Status)
  urgency: VisitTypeStatus;

  @ApiProperty({
    enum: PatientType,
    isArray: true,
    example: [PatientType.Insured, PatientType.SelfPay],
  })
  @IsArray()
  @IsEnum(PatientType, { each: true })
  patientTypes: PatientType[];
}
