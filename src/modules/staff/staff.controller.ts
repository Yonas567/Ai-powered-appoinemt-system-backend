import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { StaffService } from './staff.service';
import { RetellRoute } from '../auth/decorators/retell.decorator';
import { RetellGuard } from '../auth/guards/retell.guard';
import { WithLocationPhoneDto } from './dtos/with-location-phone.dto';
import { GetUser } from '../auth/decorators/user.decorator';
import { CreateStaffDto } from './dtos/create-staff.dto';
import { Role } from '../auth/decorators/role.decorator';
import { QueryStaffDto } from './dtos/query-staff.dto';
import { RoleGuard } from '../auth/guards/role.guard';
import { CreateProviderDto } from './dtos/create-provider.dto';
import { UserRole } from '@prisma/client';

@Controller('staff')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  // staff routes | no provider
  @Role('ADMIN', 'MANAGER')
  @UseGuards(RoleGuard)
  @Post('invite-staff')
  inviteStaff(
    @Body() createUserDto: CreateStaffDto,
    @GetUser('clinicId') clinicId: string,
  ) {
    return this.staffService.inviteStaff(createUserDto, clinicId);
  }

  @Role('ADMIN', 'MANAGER')
  @UseGuards(RoleGuard)
  @Get('staff')
  getStaff(
    @Query() queryStaffDto: QueryStaffDto,
    @GetUser('clinicId') clinicId: string,
    @GetUser('role') role: UserRole,
    @GetUser('locationIds') locationIds: string[],
  ) {
    return this.staffService.getStaff(
      queryStaffDto,
      clinicId,
      locationIds,
      role,
    );
  }

  @Role('ADMIN', 'MANAGER')
  @UseGuards(RoleGuard)
  @Delete('staff/:id')
  removeStaff(
    @Param('id') id: string,
    @GetUser('clinicId') clinicId: string,
    @GetUser('locationIds') locationIds: string[],
  ) {
    return this.staffService.removeStaff(id, clinicId, locationIds);
  }

  // practitioner routes
  @Role('ADMIN')
  @UseGuards(RoleGuard)
  @Post('create-provider')
  createPractitioner(
    @Body() createProviderDto: CreateProviderDto,
    @GetUser('clinicId') clinicId: string,
  ) {
    return this.staffService.createProvider(createProviderDto, clinicId);
  }

  @Role('ADMIN', 'MANAGER')
  @Get('provider')
  getPractitioners(@GetUser('clinicId') clinicId: string) {
    return this.staffService.getProviders(clinicId);
  }

  @Role('ADMIN')
  @UseGuards(RoleGuard)
  @Delete('provider/:id')
  removeProvider(
    @Param('id') id: string,
    @GetUser('clinicId') clinicId: string,
  ) {
    return this.staffService.removeProvider(id, clinicId);
  }

  // voice agent routes
  @RetellRoute()
  @UseGuards(RetellGuard)
  @Get('select-providers')
  selectProviders(@Query() withLocationPhoneDto: WithLocationPhoneDto) {
    return this.staffService.selectProviders(withLocationPhoneDto);
  }
}
