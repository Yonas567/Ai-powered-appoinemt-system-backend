import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateClinicDto } from './dtos/create-clinic.dto';
import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import { randomChar } from 'src/utils/helpers';
import { PaymentService } from '../payment/payment.service';
import { CreateLocationDto } from './dtos/create-location.dto';
import { VoiceAgentService } from '../voice-agent/voice-agent.service';
import { fromBusinessHoursDtoToJSON } from 'src/common/dtos/business-hours.dto';
import { CreateVisitTypeDto } from './dtos/create-visit-type.dto';
import { SetWorkingHoursDto } from './dtos/set-working-hours.dto';
import { AddHolidayDto, fromAddHolidayDtoToJSON } from './dtos/add-holiday.dto';

@Injectable()
export class ClinicService {
  constructor(
    private readonly db: TransactionHost<TransactionalAdapterPrisma>,
    private readonly paymentService: PaymentService,
    private readonly voiceAgentService: VoiceAgentService,
  ) {}

  async createClinic(createClinicDto: CreateClinicDto) {
    const clinics = await this.db.tx.clinic.findMany({
      select: { name: true },
    });

    const slug = this.createClinicSlug(
      clinics.map((clinic) => clinic.name),
      createClinicDto.name,
    );

    // Todo: integrate retell ai for creating phone numbers
    // const newCustomerPhoneNumber =
    //   await this.voiceAgentService.createCustomerPhone();

    const clinic = await this.db.tx.clinic.create({
      data: {
        name: createClinicDto.name,
        slug,
        settings: createClinicDto.settings,
        // agentPhoneNumber: newCustomerPhoneNumber,
      },
    });

    return clinic;
  }

  async createStripeCustomer(
    clinicId: string,
    name: string,
    clinicName: string,
  ) {
    const stripeCustomer = await this.paymentService.createCustomer(
      name,
      clinicName,
    );

    await this.db.tx.clinic.update({
      where: { id: clinicId },
      data: { stripeCustomerId: stripeCustomer.id },
    });
  }

  async createLocation(createLocationDto: CreateLocationDto, clinicId: string) {
    const [location, primaryLocation] = await Promise.all([
      this.db.tx.location.create({
        data: {
          name: createLocationDto.name,
          phone: createLocationDto.phone,
          email: createLocationDto.email,
          address: createLocationDto.address,
          businessHours: fromBusinessHoursDtoToJSON(
            createLocationDto.businessHours,
          ),
          scheduleRules: createLocationDto.schedulingRules,
          timezone: createLocationDto.timezone,
          clinicId,
          isPrimary: createLocationDto.isPrimary,
        },
      }),

      createLocationDto.isPrimary
        ? this.db.tx.location.findFirst({
            where: {
              clinicId,
              name: { not: createLocationDto.name },
              isPrimary: true,
            },
            select: { id: true },
          })
        : undefined,
    ]);

    // disabling existing primary location
    if (primaryLocation) {
      await this.db.tx.location.update({
        where: { id: primaryLocation.id },
        data: { isPrimary: false },
      });
    }

    return {
      message: 'Location Created Successfully',
      location,
    };
  }

  async getLocations(clinicId: string) {
    const locations = await this.db.tx.location.findMany({
      where: { clinicId },
    });

    return locations;
  }

  async selectLocations(clinicId: string) {
    return await this.getLocations(clinicId);
  }

  async getLocation(clinicId: string, locationIds: string[], id: string) {
    // Todo: a better check for role instead of location ids in access token being empty
    if (locationIds.length > 0 && !locationIds.includes(id)) {
      throw new NotFoundException(`Location not found`);
    }

    const location = await this.db.tx.location.findFirst({
      where: {
        id,
        clinicId,
      },
    });

    if (!location) {
      throw new NotFoundException(`Location not found`);
    }

    return location;
  }

  async addHoliday(
    addHolidayDto: AddHolidayDto,
    locationIds: string[],
    clinicId: string,
  ) {
    // Todo: a better check for role instead of location ids in access token being empty
    if (
      locationIds.length > 0 &&
      !locationIds.includes(addHolidayDto.locationId)
    ) {
      throw new NotFoundException(`Location not found`);
    }

    const location = await this.db.tx.location.findFirst({
      where: {
        id: addHolidayDto.locationId,
        clinicId: clinicId,
      },
    });

    if (!location) {
      throw new NotFoundException(`Location not found`);
    }

    const updatedLocation = await this.db.tx.location.update({
      where: { id: addHolidayDto.locationId },
      data: {
        holidays: {
          push: fromAddHolidayDtoToJSON(addHolidayDto),
        },
      },
    });

    return {
      message: 'Updated location successfully',
      location: updatedLocation,
    };
  }

  async setLocationWorkingHours(
    setWorkingHoursDto: SetWorkingHoursDto,
    clinicId: string,
    locationIds: string[],
    id: string,
  ) {
    // finds and throws error inside if not found
    const location = await this.getLocation(clinicId, locationIds, id);

    await this.db.tx.location.update({
      where: { id: location.id },
      data: {
        businessHours: fromBusinessHoursDtoToJSON(
          setWorkingHoursDto.businessHours,
        ),
        scheduleRules: setWorkingHoursDto.schedulingRules,
      },
    });
  }

  async selectLocationsByClinicPhone(clinicPhone: string) {
    const locations = await this.db.tx.location.findMany({
      where: { clinic: { agentPhoneNumber: clinicPhone } },
      include: {
        providerLocations: {
          select: {
            provider: {
              select: {
                id: true,
                fullName: true,
                specialty: true,
                status: true,
              },
            },
            workingHours: true,
          },
        },
      },
    });

    return locations;
  }

  async createVisitType(
    createVisitTypeDto: CreateVisitTypeDto,
    clinicId: string,
  ) {
    const visitType = await this.db.tx.visitType.create({
      data: {
        name: createVisitTypeDto.name,
        newPatientDuration: createVisitTypeDto.newPatientDuration,
        estPatientDuration: createVisitTypeDto.estPatientDuration,
        newPatientFee: createVisitTypeDto.newPatientFee,
        estPatientFee: createVisitTypeDto.estPatientFee,
        patientTypes: createVisitTypeDto.patientTypes,
        status: createVisitTypeDto.status,
        urgency: createVisitTypeDto.urgency,
        clinicId,
      },
    });

    return { message: 'Visit-Type Created Successfully', visitType };
  }

  async getVisitTypesByClinicPhone(clinicPhone: string) {
    const visitTypes = await this.db.tx.visitType.findMany({
      where: { clinic: { agentPhoneNumber: clinicPhone } },
    });

    return visitTypes;
  }

  async getVisitTypes(clinicId: string) {
    const visitTypes = await this.db.tx.visitType.findMany({
      where: { clinicId },
    });

    return visitTypes;
  }

  async selectVisitTypes(clinicId: string) {
    return await this.getVisitTypes(clinicId);
  }

  private createClinicSlug(existingSlugs: string[], clinicName: string) {
    const slugName = clinicName.replace(/s+/, '-');
    let slug = slugName;

    while (existingSlugs.some((item) => item === slug)) {
      slug = slug + randomChar();
    }

    return slug;
  }
}
