import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClinicService } from '../clinic/clinic.service';
import { StaffService } from '../staff/staff.service';
import { WithLocationPhoneDto } from '../staff/dtos/with-location-phone.dto';
import { RetellGuard } from '../auth/guards/retell.guard';
import { RetellRoute } from '../auth/decorators/retell.decorator';
import { PatientService } from '../patient/patient.service';
import { CreatePatientWithAppointmentDto } from '../patient/dtos/create-patient.dto';

@UseGuards(RetellGuard)
@RetellRoute()
@Controller('retail-ai')
export class RetailAiController {
  constructor(
    private readonly clinicService: ClinicService,
    private readonly staffService: StaffService,
    private readonly patientService: PatientService,
  ) {}

  @Post('create-appointment')
  createAppointment(
    @Body() createPatientWithAppointmentDto: CreatePatientWithAppointmentDto,
    @Query() withLocationPhoneDto: WithLocationPhoneDto,
  ) {
    return this.patientService.createPatientWithAppointment(
      createPatientWithAppointmentDto,
      withLocationPhoneDto.phoneNumber,
    );
  }

  @Get('select-locations')
  selectLocations(@Query() withLocationPhoneDto: WithLocationPhoneDto) {
    return this.clinicService.selectLocationsByClinicPhone(
      withLocationPhoneDto.phoneNumber,
    );
  }

  @Get('select-providers')
  selectProviders(@Query() withLocationPhoneDto: WithLocationPhoneDto) {
    return this.staffService.selectProviders(withLocationPhoneDto);
  }

  @Get('select-visit-types')
  selectVisitTypes(@Query() withLocationPhoneDto: WithLocationPhoneDto) {
    return this.clinicService.getVisitTypesByClinicPhone(
      withLocationPhoneDto.phoneNumber,
    );
  }

  @Get('find-patient-by-phone/:phoneNumber')
  findByPhoneNumber(
    @Query() withLocationPhoneDto: WithLocationPhoneDto,
    @Param('phoneNumber') phoneNumber: string,
  ) {
    return this.patientService.findByPhoneNumber(
      phoneNumber,
      withLocationPhoneDto.phoneNumber,
    );
  }
}
