import { UserRole } from '@prisma/client';

declare global {
  namespace Express {
    interface User {
      role: UserRole;
      email: string;
      slug: string;
      userId: string;
      clinicId: string;
      locationIds: string[];
    }

    interface Request {
      user?: User;
    }
  }
}
