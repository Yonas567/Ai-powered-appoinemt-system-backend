import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AppointmentService } from './appointment.service';
import { CreateAppointmentDto } from './dtos/create-appointment.dto';
import { GetUser } from '../auth/decorators/user.decorator';
import { UpdateAppointmentDto } from './dtos/update-appointment.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { RetellRoute } from '../auth/decorators/retell.decorator';
import { RetellGuard } from '../auth/guards/retell.guard';
import { CreateAfterHoursDto } from './dtos/create-after-hour.dto';

@ApiBearerAuth()
@Controller('appointment')
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  @UseGuards(RetellGuard)
  @RetellRoute()
  @Post()
  createAppointment(
    @Body() createAppointmentDto: CreateAppointmentDto,
    @GetUser('clinicId') clinicId: string,
  ) {
    return this.appointmentService.createAppointment(
      createAppointmentDto,
      clinicId,
    );
  }

  @Post('after-hours')
  createAfterHours(
    @Body() createAfterHoursDto: CreateAfterHoursDto,
    @GetUser('clinicId') clinicId: string,
    @GetUser('userId') userId: string,
  ) {
    return this.appointmentService.createAfterHours(
      createAfterHoursDto,
      clinicId,
      userId,
    );
  }

  @Get()
  findAllAppointments(@GetUser('clinicId') clinicId: string) {
    return this.appointmentService.findAllAppointments(clinicId);
  }

  @Get(':id')
  findOneAppointment(
    @GetUser('clinicId') clinicId: string,
    @Param('id') id: string,
  ) {
    return this.appointmentService.findOneAppointment(id, clinicId);
  }

  @Patch(':id')
  updateAppointment(
    @Body() updateAppointmentDto: UpdateAppointmentDto,
    @GetUser('clinicId') clinicId: string,
    @Param('id') id: string,
  ) {
    return this.appointmentService.updateAppointment(
      updateAppointmentDto,
      clinicId,
      id,
    );
  }

  @Delete(':id')
  deleteAppointment(
    @GetUser('clinicId') clinicId: string,
    @Param('id') id: string,
  ) {
    return this.appointmentService.deleteAppointment(clinicId, id);
  }
}
