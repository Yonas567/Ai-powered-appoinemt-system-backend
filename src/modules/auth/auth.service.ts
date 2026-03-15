import { TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { SignupDto } from './dtos/signup.dto';
import { UserRole } from '@prisma/client';
import { LoginDto } from './dtos/login.dto';
import { VerifyUserDto } from './dtos/verify-user.dto';
import { ClinicService } from '../clinic/clinic.service';
import { HashService } from './hash.service';
import { MailService } from '../mail/mail.service';
import { UserService } from '../user/user.service';
import { ConfigService } from '@nestjs/config';
import {
  APP_URL,
  LOGIN_REDIRECT_ROUTE,
  MAIL_FROM,
} from 'src/config/env-tokens';
import { CreateUserDto } from '../user/dtos/create-user.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly db: TransactionHost<TransactionalAdapterPrisma>,
    private readonly configService: ConfigService,
    private readonly hashService: HashService,
    private readonly mailService: MailService,
    private readonly clinicService: ClinicService,
    private readonly userService: UserService,
  ) {}

  async signup(signupDto: SignupDto) {
    const existingUser = await this.db.tx.user.findUnique({
      where: { email: signupDto.email },
      select: {
        isVerified: true,
      },
    });

    if (existingUser?.isVerified) {
      throw new BadRequestException(`Email already in use`);
    }

    if (!existingUser) {
      const createdClinic = await this.clinicService.createClinic(
        signupDto.clinic,
      );

      await this.createAndInviteUser(
        {
          fullName: signupDto.fullName,
          email: signupDto.email,
          role: UserRole.ADMIN,
        },
        createdClinic.id,
        [],
      );

      return { message: 'Verification email sent' };
    }

    const token = this.hashService.generateToken();
    const tokenGeneratedId = this.hashService.generateToken();

    await this.db.tx.user.update({
      where: {
        email: signupDto.email,
      },
      data: {
        fullName: signupDto.fullName,
        loginTokens: {
          create: {
            token: await this.hashService.hashToken(token),
            generatedId: tokenGeneratedId,
          },
        },
      },
    });

    // centralize with create and invite
    await this.mailService.sendMail({
      from: this.configService.get(MAIL_FROM),
      to: signupDto.email,
      subject: 'Verification Link for CareOS Clinic System',
      html: `<p>Use this <a href="${this.getLoginLink(token, tokenGeneratedId).link}">verification link</a> to your CareOS account.<br />If you haven't requested a service nor get invited, ignore this email.</p>`,
      text: 'Verification link sent.',
    });

    return { message: 'Verification email sent' };
  }

  async login(loginDto: LoginDto) {
    const user = await this.db.tx.user.findUnique({
      where: {
        email: loginDto.email,
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      throw new BadRequestException(`User not found with this email`);
    }

    const { token, hashedToken, tokenGeneratedId } =
      await this.createLoginToken();

    await Promise.all([
      // creating the login token
      this.db.tx.loginToken.create({
        data: {
          token: hashedToken,
          generatedId: tokenGeneratedId,
          userId: user.id,
        },
      }),

      // updating the last login of the user
      this.db.tx.user.update({
        where: { email: loginDto.email },
        data: {
          lastLoginAt: new Date(),
        },
      }),
    ]);

    await this.mailService.sendMail({
      from: this.configService.get(MAIL_FROM),
      to: loginDto.email,
      subject: 'Login Link for CareOS Clinic System',
      html: `<p>Use this <a href="${this.getLoginLink(token, tokenGeneratedId).link}">login link</a> to your CareOS account.</p>`,
      text: 'Login link sent.',
    });

    return { message: 'Login email sent' };
  }

  async verifyUser(verifyUserDto: VerifyUserDto) {
    const { token, tokenGeneratedId } = this.parseLoginToken(
      verifyUserDto.token,
    );

    const loginToken = await this.db.tx.loginToken.findUnique({
      where: {
        generatedId: tokenGeneratedId,
      },
      select: {
        token: true,
        isUsed: true,
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            isVerified: true,
            locations: true,
            clinicId: true,
            clinic: {
              select: {
                name: true,
                slug: true,
              },
            },
          },
        },
      },
    });

    if (!loginToken) {
      this.logger.error('No login token with this magic link token');
      throw new UnauthorizedException(`Invalid magic link`);
    }

    if (loginToken.isUsed) {
      this.logger.error('Login token has been used');
      throw new UnauthorizedException(`Invalid magic link`);
    }

    try {
      if (
        !(await this.hashService.verifyHash({
          hashed: loginToken.token,
          plain: token,
        }))
      ) {
        throw new BadRequestException(`Invalid magic link`);
      }
    } catch {
      this.logger.error('Failed to verify token');
      throw new UnauthorizedException(`Invalid magic link`);
    }

    const user = loginToken.user;

    // Todo: add token expiration with values for expiration time from env
    await Promise.all([
      // update token as used
      this.db.tx.loginToken.update({
        where: {
          generatedId: tokenGeneratedId,
        },
        data: {
          isUsed: true,
        },
      }),

      // if the user has not been verified with the email yet, verify it
      user.isVerified ? null : this.userService.verifyUser(user.id),

      // if the user has not been verified with the email yet, create a stripe customer id for it
      user.isVerified
        ? null
        : this.clinicService.createStripeCustomer(
            user.clinicId,
            user.fullName,
            user.clinic.name,
          ),
    ]);

    return {
      accessToken: this.hashService.generateAccessToken({
        email: user.email,
        slug: user.clinic.slug,
        userId: user.id,
        role: user.role,
        locationIds: user.locations.map((location) => location.id),
        clinicId: user.clinicId,
      }),
      email: user.email,
      slug: user.clinic.slug,
      userId: user.id,
      role: user.role,
      clinicId: user.clinicId,
      locationIds: user.locations.map((location) => location.id),
    };
  }

  async getMe(userId: string) {
    const user = await this.db.tx.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        clinic: { select: { name: true, slug: true } },
      },
    });

    if (!user) {
      throw new UnauthorizedException(`Invalid Verified Account`);
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      clinicName: user.clinic.name,
      clinicSlug: user.clinic.slug,
    };
  }

  async createAndInviteUser(
    createUserDto: CreateUserDto,
    clinicId: string,
    locationIds: string[],
  ) {
    const { token, hashedToken, tokenGeneratedId } =
      await this.createLoginToken();

    await this.db.tx.user.create({
      data: {
        email: createUserDto.email,
        fullName: createUserDto.fullName,
        role: createUserDto.role,
        locations: {
          connect: locationIds.map((id) => ({
            id,
          })),
        },
        clinicId,

        loginTokens: {
          create: {
            token: hashedToken,
            generatedId: tokenGeneratedId,
          },
        },
      },
    });

    await this.mailService.sendMail({
      from: this.configService.get(MAIL_FROM),
      to: createUserDto.email,
      subject: 'Verification Link for CareOS Clinic System',
      html: `<p>Use this <a href="${this.getLoginLink(token, tokenGeneratedId).link}">login link</a> to your CareOS account.</p>`,
      text: 'Verification link sent.',
    });
  }

  private async createLoginToken() {
    const token = this.hashService.generateToken();
    const hashedToken = await this.hashService.hashToken(token);
    const tokenGeneratedId = this.hashService.generateToken();

    return { token, hashedToken, tokenGeneratedId };
  }

  private getLoginLink(token: string, tokenGeneratedId: string) {
    return {
      link: `${this.configService.get(APP_URL)}/${this.configService.get(LOGIN_REDIRECT_ROUTE)}?token=${token}-${tokenGeneratedId}`,
    };
  }

  private parseLoginToken(loginToken: string) {
    if (!loginToken.includes('-')) {
      throw new BadRequestException(`Invalid magic link`);
    }
    const [token, tokenGeneratedId] = loginToken.split('-');
    return { token, tokenGeneratedId };
  }
}
