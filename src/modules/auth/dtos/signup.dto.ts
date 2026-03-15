import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { CreateClinicDto } from 'src/modules/clinic/dtos/create-clinic.dto';

export class SignupDto {
  @ApiProperty({
    example: 'johndoe@email.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'John Doe Smith',
  })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ type: CreateClinicDto })
  @Type(() => CreateClinicDto)
  @ValidateNested()
  clinic: CreateClinicDto;
}
