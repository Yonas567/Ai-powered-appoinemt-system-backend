import { Module } from '@nestjs/common';
import { VoiceAgentService } from './voice-agent.service';

@Module({
  providers: [VoiceAgentService],
  exports: [VoiceAgentService],
})
export class VoiceAgentModule {}
