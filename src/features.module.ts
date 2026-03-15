import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { PatientModule } from './modules/patient/patient.module';
import { AppointmentModule } from './modules/appointment/appointment.module';
import { StaffModule } from './modules/staff/staff.module';
import { RetailAiModule } from './modules/retail-ai/retail-ai.module';

@Module({
  imports: [
    AuthModule,
    UserModule,
    PatientModule,
    AppointmentModule,
    StaffModule,
    RetailAiModule,
  ],
})
export class FeaturesModule {}
