import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAppointmentDto } from './dtos/create-appointment.dto';
import { UpdateAppointmentDto } from './dtos/update-appointment.dto';
import { CreateAfterHoursDto } from './dtos/create-after-hour.dto';
import { AppointmentDays } from './appointment.constants';

@Injectable()
export class AppointmentService {
  constructor(
    private readonly db: TransactionHost<TransactionalAdapterPrisma>,
  ) {}

  async createAppointment(
    createAppointmentDto: CreateAppointmentDto,
    clinicId: string,
  ) {
    const createdAppointment = await this.db.tx.appointment.create({
      data: {
        appointmentDate: createAppointmentDto.appointmentDate,
        appointmentTime: createAppointmentDto.appointmentTime,
        durationMinutes: createAppointmentDto.durationMinutes,
        reasonForVisit: createAppointmentDto.reasonForVisit,
        patientType: createAppointmentDto.patientType,
        status: createAppointmentDto.status,
        source: createAppointmentDto.source,
        insuranceVerified: createAppointmentDto.insuranceVerified,
        notes: createAppointmentDto.notes,
        patientId: createAppointmentDto.patientId,
        providerId: createAppointmentDto.providerId,
        locationId: '',
        clinicId,
      },
    });

    return {
      message: 'Appointment Created Successfully',
      appointment: createdAppointment,
    };
  }

  async createAfterHours(
    createAfterHoursDto: CreateAfterHoursDto,
    clinicId: string,
    userId: string,
  ) {
    const provider = await this.db.tx.provider.findFirst({
      where: { id: createAfterHoursDto.providerId, clinicId },
      select: { id: true },
    });

    if (!provider) {
      throw new NotFoundException(`Provider not found`);
    }

    const afterHours = this.processAfterHoursFromDto(createAfterHoursDto);

    await this.db.tx.afterHour.createMany({
      data: afterHours.map((afterHour) => ({
        ...afterHour,
        createdById: userId,
        clinicId,
      })),
    });

    return {
      message: 'After hours created successfully',
    };
  }

  async findAllAppointments(clinicId: string) {
    const appointments = await this.db.tx.appointment.findMany({
      where: { clinicId },
    });

    return appointments;
  }

  async findOneAppointment(id: string, clinicId: string) {
    const appointment = await this.db.tx.appointment.findFirst({
      where: { id, clinicId },
    });

    if (!appointment) {
      throw new NotFoundException(`Appointment not found`);
    }

    return appointment;
  }

  async updateAppointment(
    updateAppointmentDto: UpdateAppointmentDto,
    clinicId: string,
    id: string,
  ) {
    const appointment = await this.db.tx.appointment.findFirst({
      where: { id, clinicId },
    });

    if (!appointment) {
      throw new NotFoundException(`Appointment not found`);
    }

    const updatedAppointment = await this.db.tx.appointment.update({
      where: { id },
      data: {
        appointmentDate: updateAppointmentDto.appointmentDate,
        appointmentTime: updateAppointmentDto.appointmentTime,
        durationMinutes: updateAppointmentDto.durationMinutes,
        reasonForVisit: updateAppointmentDto.reasonForVisit,
        patientType: updateAppointmentDto.patientType,
        status: updateAppointmentDto.status,
        source: updateAppointmentDto.source,
        insuranceVerified: updateAppointmentDto.insuranceVerified,
        notes: updateAppointmentDto.notes,
        patientId: updateAppointmentDto.patientId,
      },
    });

    return {
      message: 'Appointment Updated Successfully',
      appointment: updatedAppointment,
    };
  }

  async deleteAppointment(clinicId: string, id: string) {
    const appointment = await this.db.tx.appointment.findFirst({
      where: { id, clinicId },
    });

    if (!appointment) {
      throw new NotFoundException(`Appointment not found`);
    }

    const deletedAppointment = await this.db.tx.appointment.delete({
      where: { id },
    });

    return {
      message: 'Appointment Removed Successfully',
      appointment: deletedAppointment,
    };
  }

  private processAfterHoursFromDto(createAfterHoursDto: CreateAfterHoursDto) {
    const startTime = createAfterHoursDto.startTime;

    if (createAfterHoursDto.days.length === 0) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { days: _days, ...afterHour } = createAfterHoursDto;
      return [
        {
          ...afterHour,
        },
      ];
    }

    const uniqueDays = Array.from(new Set(createAfterHoursDto.days))
      .map((day) => AppointmentDays[day])
      .sort((a, b) => a - b);

    const firstDay = uniqueDays[0];

    const processedAfterHours = uniqueDays.map((day) => {
      if (day === firstDay) {
        return { ...createAfterHoursDto };
      }

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { days: _days, ...afterHour } = createAfterHoursDto;

      const newStartTime = new Date(startTime);
      newStartTime.setDate(newStartTime.getDate() + (day - firstDay));

      return {
        ...afterHour,
        startTime: newStartTime,
      };
    });

    return processedAfterHours;
  }
}
