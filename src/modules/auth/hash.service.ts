import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon from 'argon2';
import { randomBytes } from 'crypto';
import { UserAccessTokenPayload } from './auth.types';

@Injectable()
export class HashService {
  constructor(private readonly jwtService: JwtService) {}

  generateAccessToken({
    email,
    slug,
    userId,
    role,
    clinicId,
    locationIds,
  }: UserAccessTokenPayload) {
    return {
      access_token: this.jwtService.sign({
        email,
        slug,
        userId,
        role,
        clinicId,
        locationIds,
      }),
    };
  }

  async hashToken(token: string) {
    return await argon.hash(token, {
      type: argon.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });
  }

  async verifyHash({ hashed, plain }: { hashed: string; plain: string }) {
    return await argon.verify(hashed, plain);
  }

  generateToken() {
    return randomBytes(16).toString('hex');
  }
}
