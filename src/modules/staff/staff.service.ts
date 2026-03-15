import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { WithLocationPhoneDto } from './dtos/with-location-phone.dto';
import { CreateStaffDto } from './dtos/create-staff.dto';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth/auth.service';
import { QueryStaffDto } from './dtos/query-staff.dto';
import { CreateProviderDto } from './dtos/create-provider.dto';
import { fromBusinessHoursDtoToJSON } from 'src/common/dtos/business-hours.dto';
import { AggregateProviderAppointmentArgs } from './types/staff-service-args.types';

@Injectable()
export class StaffService {
  constructor(
    private readonly db: TransactionHost<TransactionalAdapterPrisma>,
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {}

  async inviteStaff(createStaffDto: CreateStaffDto, clinicId: string) {
    await this.authService.createAndInviteUser(
      createStaffDto,
      clinicId,
      createStaffDto.locationIds,
    );

    return { message: 'Staff Invited Successfully' };
  }

  async getStaff(
    queryStaffDto: QueryStaffDto,
    clinicId: string,
    locationIds: string[],
    role: UserRole,
  ) {
    const staff = await this.db.tx.user.findMany({
      where: {
        clinicId,
        locations: {
          ...(role === 'MANAGER'
            ? {
                some: {
                  id: {
                    in: queryStaffDto.locationId
                      ? [queryStaffDto.locationId]
                      : locationIds,
                  },
                },
              }
            : {}),
        },
        role: {
          not: UserRole.ADMIN,
        },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        locations: {
          select: {
            name: true,
            address: true,
          },
        },
      },
    });

    return staff;
  }

  async removeStaff(id: string, clinicId: string, locationIds: string[]) {
    const staff = await this.db.tx.user.findFirst({
      where: {
        id,
        clinicId,
        ...(locationIds.length === 0
          ? {}
          : {
              locations: {
                every: {
                  id: {
                    in: locationIds,
                  },
                },
              },
            }),
      },
    });

    if (!staff) {
      throw new NotFoundException('Staff member not found');
    }

    await this.db.tx.user.delete({ where: { id } });

    return {
      message: 'Staff Removed Successfully',
    };
  }

  async createProvider(createProviderDto: CreateProviderDto, clinicId: string) {
    const provider = await this.db.tx.provider.create({
      data: {
        fullName: createProviderDto.fullName,
        gender: createProviderDto.gender,
        title: createProviderDto.title,
        status: createProviderDto.status,
        specialty: createProviderDto.specialty,
        languages: createProviderDto.languages,
        bio: createProviderDto.bio,
        clinicId,
        providerLocations: {
          create: createProviderDto.providerLocations.map((location) => ({
            locationId: location.locationId,
            workingHours: fromBusinessHoursDtoToJSON(location.workingHours),
          })),
        },
        providerVisitTypes: {
          create: createProviderDto.providerVisitTypes.map((visitType) => ({
            visitTypeId: visitType.visitTypeId,
          })),
        },
      },
    });

    return {
      message: `Created Provider Successfully`,
      provider,
    };
  }

  async getProviders(clinicId: string) {
    const providers = await this.getProvidersForTimeTable(clinicId);

    const processedProviders = providers.map((provider) => ({
      ...provider,
      appointments: this.aggregateProviderAppointments(provider.appointments),
    }));

    return processedProviders;
  }

  async removeProvider(id: string, clinicId: string) {
    const provider = await this.db.tx.provider.findFirst({
      where: {
        id,
        clinicId,
      },
    });

    if (!provider) {
      throw new NotFoundException(`Provider not found`);
    }

    await this.db.tx.provider.delete({ where: { id } });

    return {
      message: 'Provider Removed Successfully',
    };
  }

  async selectProviders(withLocationPhoneDto: WithLocationPhoneDto) {
    const providers = await this.getProvidersForTimeTable(
      withLocationPhoneDto.phoneNumber,
    );

    const processedProviders = providers.map((provider) => ({
      ...provider,
      appointments: this.aggregateProviderAppointments(provider.appointments),
    }));

    return processedProviders;
  }

  private aggregateProviderAppointments<
    T extends AggregateProviderAppointmentArgs,
  >(appointments: T[]) {
    const groupedAppointmentsMap = new Map<string, T[]>();

    for (const appointment of appointments) {
      const appointmentDate = appointment.appointmentDate.toISOString();

      const dateAppointments = groupedAppointmentsMap.get(appointmentDate);

      if (appointmentDate) {
        dateAppointments.push(appointment);
        return;
      }

      groupedAppointmentsMap.set(appointmentDate, [appointment]);
    }

    const aggregatedAppointments = Array.from(groupedAppointmentsMap).map(
      ([date, dateAppointments]) => ({
        date,
        appointments: dateAppointments,
      }),
    );

    return aggregatedAppointments;
  }

  // clinic identifier could be phone number or id
  private async getProvidersForTimeTable(clinicIdentifier: string) {
    const providers = await this.db.tx.provider.findMany({
      where: {
        OR: [
          {
            clinic: { agentPhoneNumber: clinicIdentifier },
          },
          { clinicId: clinicIdentifier },
        ],
      },
      select: {
        id: true,
        title: true,
        fullName: true,
        bio: true,
        specialty: true,
        gender: true,
        status: true,
        languages: true,
        providerVisitTypes: {
          select: {
            visitType: true,
          },
        },
        appointments: {
          orderBy: {
            appointmentDate: 'asc',
          },
          select: {
            id: true,
            durationMinutes: true,
            appointmentDate: true,
            appointmentTime: true,
            insuranceVerified: true,
            notes: true,
            reasonForVisit: true,
            status: true,
            patientType: true,
            location: {
              select: {
                id: true,
                name: true,
                address: true,
              },
            },
            patient: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        providerLocations: true,
        afterHours: {
          orderBy: {
            startTime: 'asc',
          },
        },
      },
    });

    return providers;
  }
}
