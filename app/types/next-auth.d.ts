// types/next-auth.d.ts    (or auth.d.ts)

import { DefaultSession, DefaultUser } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  /**
   * The shape of the user object returned in the OAuth providers' `profile` callback,
   * or the second parameter of the `session` callback, when using a database.
   */
  interface User extends DefaultUser {
    role?: string; // or 'user' | 'admin' | 'moderator' if you want enum-like
    // id: string;       // usually already there, but you can make it required if needed
  }

  /**
   * The shape of the account object returned in the OAuth providers' `account` callback.
   * Not used often, but good to extend if needed.
   */
  // interface Account { ... }

  /**
   * Returned by `useSession`, `auth`, `getSession`, etc.
   */
  interface Session {
    user: {
      /** The user's id. */
      id: string;
      role: string; // ← this is what you need for session.user.role
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  /** Returned by the `jwt` callback and `auth()`, when using JWT sessions */
  interface JWT extends DefaultJWT {
    id: string;
    role: string; // so role survives round-trips in JWT
  }
}
