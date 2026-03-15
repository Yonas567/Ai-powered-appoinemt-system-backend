import { UserRole } from '@prisma/client';

export type UserAccessTokenPayload = {
  email: string;
  slug: string;
  userId: string;
  clinicId: string;
  locationIds: string[];
  role: UserRole;
};

export type AuthEmailPayload = {
  from: string;
  to: string;
  generatedId: string;
  subject: string;
  link: string;
};
