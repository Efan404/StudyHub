/**
 * Extend NextAuth types to include custom user properties
 */

import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      isCityUEmail?: boolean;
    };
  }

  interface User {
    id: string;
    email: string;
    name?: string | null;
    image?: string | null;
    isCityUEmail?: boolean;
    githubUsername?: string | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    isCityUEmail?: boolean;
  }
}
