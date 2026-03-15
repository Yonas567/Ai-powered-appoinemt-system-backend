import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { ClinicModule } from '../clinic/clinic.module';
import { JwtModule } from '@nestjs/jwt';
import { HashService } from './hash.service';
import { MailModule } from '../mail/mail.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JWT_EXPIRES_IN, JWT_SECRET } from 'src/config/env-tokens';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          secret: configService.get(JWT_SECRET),
          signOptions: { expiresIn: configService.get(JWT_EXPIRES_IN) },
        };
      },
    }),
    MailModule,
    ClinicModule,
    UserModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, HashService, JwtStrategy],
  exports: [AuthService, HashService],
})
export class AuthModule {}
