import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PatientService } from './patient.service';
import { GetUser } from '../auth/decorators/user.decorator';
import { CreatePatientDto } from './dtos/create-patient.dto';
import { UpdatePatientDto } from './dtos/update-patient.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { RetellGuard } from '../auth/guards/retell.guard';
import { RetellRoute } from '../auth/decorators/retell.decorator';
import { WithLocationPhoneDto } from '../staff/dtos/with-location-phone.dto';

@ApiBearerAuth()
@Controller('patient')
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  @Post()
  createPatient(
    @Body() createPatientDto: CreatePatientDto,
    @GetUser('clinicId') clinicId: string,
    @GetUser('slug') slug: string,
  ) {
    return this.patientService.createPatient(createPatientDto, clinicId, slug);
  }

  @Get()
  findAllPatients(@GetUser('clinicId') clinicId: string) {
    return this.patientService.findAllPatients(clinicId);
  }

  @Get(':id')
  findOnePatient(
    @GetUser('clinicId') clinicId: string,
    @Param('id') id: string,
  ) {
    return this.patientService.findOnePatient(id, clinicId);
  }

  @UseGuards(RetellGuard)
  @RetellRoute()
  @Get('find-by-phone/:phoneNumber')
  findByPhoneNumber(
    @Query() withLocationPhoneDto: WithLocationPhoneDto,
    @Param('phoneNumber') phoneNumber: string,
  ) {
    return this.patientService.findByPhoneNumber(
      phoneNumber,
      withLocationPhoneDto.phoneNumber,
    );
  }

  @Patch(':id')
  updatePatient(
    @Body() updatePatientDto: UpdatePatientDto,
    @GetUser('clinicId') clinicId: string,
    @Param('id') id: string,
  ) {
    return this.patientService.updatePatient(updatePatientDto, clinicId, id);
  }

  @Delete(':id')
  deletePatient(
    @GetUser('clinicId') clinicId: string,
    @Param('id') id: string,
  ) {
    return this.patientService.deletePatient(clinicId, id);
  }
}
