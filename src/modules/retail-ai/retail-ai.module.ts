import { Module } from '@nestjs/common';
import { RetailAiController } from './retail-ai.controller';
import { ClinicModule } from '../clinic/clinic.module';
import { StaffModule } from '../staff/staff.module';
import { PatientModule } from '../patient/patient.module';

@Module({
  imports: [ClinicModule, StaffModule, PatientModule],
  controllers: [RetailAiController],
})
export class RetailAiModule {}
