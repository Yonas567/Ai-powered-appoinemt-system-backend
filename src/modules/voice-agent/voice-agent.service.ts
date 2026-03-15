import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Retell from 'retell-sdk';
import { RETELL_API_KEY } from 'src/config/env-tokens';

@Injectable()
export class VoiceAgentService {
  private readonly agentClient: Retell;

  constructor(private readonly configService: ConfigService) {
    this.agentClient = new Retell({
      apiKey: this.configService.get(RETELL_API_KEY),
    });
  }

  async createCustomerPhone(nickname?: string) {
    const phone = await this.agentClient.phoneNumber.create({ nickname });
    return phone.phone_number;
  }
}
