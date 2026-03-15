import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClinicService } from './clinic.service';
import { CreateLocationDto } from './dtos/create-location.dto';
import { GetUser } from '../auth/decorators/user.decorator';
import { Role } from '../auth/decorators/role.decorator';
import { RoleGuard } from '../auth/guards/role.guard';
import { CreateVisitTypeDto } from './dtos/create-visit-type.dto';
import { SetWorkingHoursDto } from './dtos/set-working-hours.dto';
import { AddHolidayDto } from './dtos/add-holiday.dto';

@Controller('clinic')
export class ClinicController {
  constructor(private readonly clinicService: ClinicService) {}

  @Role('ADMIN')
  @UseGuards(RoleGuard)
  @Post('location')
  createLocation(
    @Body() createLocationDto: CreateLocationDto,
    @GetUser('clinicId') clinicId: string,
  ) {
    return this.clinicService.createLocation(createLocationDto, clinicId);
  }

  @Role('ADMIN', 'MANAGER')
  @UseGuards(RoleGuard)
  @Get('location')
  getLocations(@GetUser('clinicId') clinicId: string) {
    return this.clinicService.getLocations(clinicId);
  }

  @Role('ADMIN', 'MANAGER')
  @UseGuards(RoleGuard)
  @Get('select-location')
  selectLocations(@GetUser('clinicId') clinicId: string) {
    return this.clinicService.selectLocations(clinicId);
  }

  @Role('ADMIN', 'MANAGER')
  @UseGuards(RoleGuard)
  @Get('location/:id')
  getLocation(
    @GetUser('clinicId') clinicId: string,
    @GetUser('locationIds') locationIds: string[],
    @Param('id') id: string,
  ) {
    return this.clinicService.getLocation(clinicId, locationIds, id);
  }

  @Role('ADMIN', 'MANAGER')
  @UseGuards(RoleGuard)
  @Post('holiday')
  addHoliday(
    @Body() addHolidayDto: AddHolidayDto,
    @GetUser('locationIds') locationIds: string[],
    @GetUser('clinicId') clinicId: string,
  ) {
    return this.clinicService.addHoliday(addHolidayDto, locationIds, clinicId);
  }

  @Role('ADMIN', 'MANAGER')
  @UseGuards(RoleGuard)
  @Patch('location/working-hours/:id')
  setLocationWorkingHours(
    @Body() setWorkingHoursDto: SetWorkingHoursDto,
    @GetUser('clinicId') clinicId: string,
    @GetUser('locationIds') locationIds: string[],
    @Param('id') id: string,
  ) {
    return this.clinicService.setLocationWorkingHours(
      setWorkingHoursDto,
      clinicId,
      locationIds,
      id,
    );
  }

  @Role('ADMIN', 'MANAGER')
  @UseGuards(RoleGuard)
  @Post('visit-type')
  createVisitType(
    @Body() createVisitTypeDto: CreateVisitTypeDto,
    @GetUser('clinicId') clinicId: string,
  ) {
    return this.clinicService.createVisitType(createVisitTypeDto, clinicId);
  }

  @Role('ADMIN', 'MANAGER')
  @UseGuards(RoleGuard)
  @Get('visit-type')
  getVisitTypes(@GetUser('clinicId') clinicId: string) {
    return this.clinicService.getVisitTypes(clinicId);
  }

  @Role('ADMIN', 'MANAGER')
  @UseGuards(RoleGuard)
  @Get('select-visit-type')
  selectVisitTypes(@GetUser('clinicId') clinicId: string) {
    return this.clinicService.selectVisitTypes(clinicId);
  }
}
