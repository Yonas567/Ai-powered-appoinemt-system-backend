import {
  CanActivate,
  ExecutionContext,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable } from 'rxjs';
import { Request } from 'express';
import { RETELL_VERIFICATION_KEY } from 'src/config/env-tokens';
import { RETELL_VERIFICATION_HEADER } from '../auth.constants';

@Injectable()
export class RetellGuard implements CanActivate {
  private readonly logger = new Logger(RetellGuard.name);

  constructor(private readonly configService: ConfigService) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    const retellVerificationKey = this.configService.get(
      RETELL_VERIFICATION_KEY,
    );

    if (!retellVerificationKey) {
      this.logger.error('Retell verification key not provided in env');
      throw new InternalServerErrorException();
    }

    if (request.headers[RETELL_VERIFICATION_HEADER] !== retellVerificationKey) {
      return false;
    }

    return true;
  }
}
