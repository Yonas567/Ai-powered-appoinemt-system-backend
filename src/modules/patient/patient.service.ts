import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import { Injectable, NotFoundException } from '@nestjs/common';
import {
  CreatePatientDto,
  CreatePatientWithAppointmentDto,
} from './dtos/create-patient.dto';
import { UpdatePatientDto } from './dtos/update-patient.dto';
import { randomBytes } from 'crypto';

@Injectable()
export class PatientService {
  constructor(
    private readonly db: TransactionHost<TransactionalAdapterPrisma>,
  ) {}

  async createPatient(
    createPatientDto: CreatePatientDto,
    clinicId: string,
    slug: string,
  ) {
    const clinicPatientsCount = await this.db.tx.patient.count({
      where: { clinicId },
    });

    const patientId = this.generatePatientId(slug, clinicPatientsCount);

    const createdPatient = await this.db.tx.patient.create({
      data: {
        generatedId: patientId,
        firstName: createPatientDto.firstName,
        lastName: createPatientDto.lastName,
        dateOfBirth: createPatientDto.dateOfBirth,
        address: createPatientDto.address,
        patientType: createPatientDto.patientType,
        phoneNumber: createPatientDto.phoneNumber,
        status: createPatientDto.status,
        email: createPatientDto.email,
        insuranceName: createPatientDto.insuranceName,
        insuranceMemberId: createPatientDto.insuranceMemberId,
        insuranceGroupId: createPatientDto.insuranceGroupId,
        insuranceCardFrontUrl: createPatientDto.insuranceCardFrontUrl,
        insuranceCardBackUrl: createPatientDto.insuranceCardBackUrl,
        insuranceVerifiedAt: createPatientDto.insuranceVerifiedAt,
        lastVisitDate: createPatientDto.lastVisitDate,
        totalVisits: createPatientDto.totalVisits ?? 0,
        clinicId,
      },
    });

    return { message: 'Created Patient Successfully', patient: createdPatient };
  }

  async createPatientWithAppointment(
    createPatientWithAppointmentDto: CreatePatientWithAppointmentDto,
    clinicPhone: string,
  ) {
    const clinic = await this.db.tx.clinic.findUnique({
      where: { agentPhoneNumber: clinicPhone },
      select: {
        id: true,
        slug: true,
      },
    });

    if (!clinic) {
      throw new NotFoundException(`No clinic found with this agent number`);
    }

    const clinicPatientsCount = await this.db.tx.patient.count({
      where: {
        clinicId: clinic.id,
      },
    });

    const patientId = this.generatePatientId(clinic.slug, clinicPatientsCount);

    const createAppointmentDto = createPatientWithAppointmentDto.appointment;

    const createdPatient = await this.db.tx.patient.create({
      data: {
        generatedId: patientId,
        firstName: createPatientWithAppointmentDto.firstName,
        lastName: createPatientWithAppointmentDto.lastName,
        dateOfBirth: createPatientWithAppointmentDto.dateOfBirth,
        address: createPatientWithAppointmentDto.address,
        patientType: createPatientWithAppointmentDto.patientType,
        phoneNumber: createPatientWithAppointmentDto.phoneNumber,
        status: createPatientWithAppointmentDto.status,
        email: createPatientWithAppointmentDto.email,
        insuranceName: createPatientWithAppointmentDto.insuranceName,
        insuranceMemberId: createPatientWithAppointmentDto.insuranceMemberId,
        insuranceGroupId: createPatientWithAppointmentDto.insuranceGroupId,
        insuranceCardFrontUrl:
          createPatientWithAppointmentDto.insuranceCardFrontUrl,
        insuranceCardBackUrl:
          createPatientWithAppointmentDto.insuranceCardBackUrl,
        insuranceVerifiedAt:
          createPatientWithAppointmentDto.insuranceVerifiedAt,
        lastVisitDate: createPatientWithAppointmentDto.lastVisitDate,
        totalVisits: createPatientWithAppointmentDto.totalVisits ?? 0,
        clinicId: clinic.id,
        appointments: {
          create: {
            appointmentDate: createAppointmentDto.appointmentDate,
            appointmentTime: createAppointmentDto.appointmentTime,
            durationMinutes: createAppointmentDto.durationMinutes,
            reasonForVisit: createAppointmentDto.reasonForVisit,
            patientType: createAppointmentDto.patientType,
            status: createAppointmentDto.status,
            source: createAppointmentDto.source,
            insuranceVerified: createAppointmentDto.insuranceVerified,
            notes: createAppointmentDto.notes,
            providerId: createAppointmentDto.providerId,
            locationId: createAppointmentDto.locationId,
            clinicId: clinic.id,
          },
        },
      },
    });

    return createdPatient;
  }

  async findAllPatients(clinicId: string) {
    const patients = await this.db.tx.patient.findMany({ where: { clinicId } });
    return patients;
  }

  async findOnePatient(id: string, clinicId: string) {
    const patient = await this.db.tx.patient.findFirst({
      where: { id, clinicId },
    });

    if (!patient) {
      throw new NotFoundException(`Patient not found`);
    }

    return patient;
  }

  async findByPhoneNumber(id: string, clinicPhone: string) {
    const patient = await this.db.tx.patient.findUnique({
      where: { id },
      include: {
        clinic: {
          select: {
            agentPhoneNumber: true,
          },
        },
      },
    });

    if (!patient) {
      throw new NotFoundException(`Patient not found`);
    }

    // patient found but not a client of this clinic
    if (patient.clinic.agentPhoneNumber !== clinicPhone) {
      throw new NotFoundException(`Patient not found`);
    }

    return patient;
  }

  async updatePatient(
    updatePatientDto: UpdatePatientDto,
    id: string,
    clinicId: string,
  ) {
    const existingPatient = await this.db.tx.patient.findFirst({
      where: { id, clinicId },
    });

    if (!existingPatient) {
      throw new NotFoundException(`Patient not found`);
    }

    const updatedPatient = await this.db.tx.patient.update({
      where: { id },
      data: {
        firstName: updatePatientDto.firstName,
        lastName: updatePatientDto.lastName,
        dateOfBirth: updatePatientDto.dateOfBirth,
        address: updatePatientDto.address,
        patientType: updatePatientDto.patientType,
        phoneNumber: updatePatientDto.phoneNumber,
        status: updatePatientDto.status,
        email: updatePatientDto.email,
        insuranceName: updatePatientDto.insuranceName,
        insuranceMemberId: updatePatientDto.insuranceMemberId,
        insuranceGroupId: updatePatientDto.insuranceGroupId,
        insuranceCardFrontUrl: updatePatientDto.insuranceCardFrontUrl,
        insuranceCardBackUrl: updatePatientDto.insuranceCardBackUrl,
        insuranceVerifiedAt: updatePatientDto.insuranceVerifiedAt,
        lastVisitDate: updatePatientDto.lastVisitDate,
        totalVisits: updatePatientDto.totalVisits ?? 0,
      },
    });

    return {
      message: 'Patient Updated Successfully',
      patient: updatedPatient,
    };
  }

  async deletePatient(id: string, clinicId: string) {
    const existingPatient = await this.db.tx.patient.findFirst({
      where: { id, clinicId },
    });

    if (!existingPatient) {
      throw new NotFoundException(`Patient not found`);
    }

    const deletedPatient = await this.db.tx.patient.delete({ where: { id } });

    return {
      message: 'Patient Removed Successfully',
      patient: deletedPatient,
    };
  }

  private async addPatientVisit(patientId: string) {
    await this.db.tx.patient.update({
      where: { id: patientId },
      data: {
        totalVisits: {
          increment: 1,
        },
      },
    });
  }

  private generatePatientId(slug: string, clinicUsersCount: number) {
    return `${slug}-${randomBytes(3).toString('hex')}${clinicUsersCount + 1}`;
  }
}
