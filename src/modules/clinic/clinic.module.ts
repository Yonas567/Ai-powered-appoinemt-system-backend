import { Module } from '@nestjs/common';
import { ClinicService } from './clinic.service';
import { ClinicController } from './clinic.controller';
import { PaymentModule } from '../payment/payment.module';
import { VoiceAgentModule } from '../voice-agent/voice-agent.module';

@Module({
  imports: [PaymentModule, VoiceAgentModule],
  controllers: [ClinicController],
  providers: [ClinicService],
  exports: [ClinicService],
})
export class ClinicModule {}
