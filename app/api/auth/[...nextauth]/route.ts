/**
 * @swagger
 * /api/auth/{...nextauth}:
 *   get:
 *     tags: [Auth]
 *     summary: NextAuth handler
 *     responses:
 *       200:
 *         description: Auth handled
 */

import NextAuth, { NextAuthConfig } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import connectDB from "@/app/lib/db";
import User from "@/app/models/User";

export const dynamic = 'force-dynamic';

export const authOptions: NextAuthConfig = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        await connectDB();

        const user = await User.findOne({ email: credentials?.email }).select(
          "+password",
        );

        if (!user || !credentials?.password) {
          throw new Error("Invalid credentials");
        }

        const isMatch = await user.comparePassword(credentials.password);
        if (!isMatch) throw new Error("Invalid credentials");

        user.lastLogin = new Date();
        user.loginCount += 1;
        await user.save();

        return {
          id: user._id.toString(),
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        await connectDB();

        const existingUser = await User.findOne({ email: user.email });

        if (!existingUser) {
          await User.create({
            firstName: user.name?.split(" ")[0] || "User",
            lastName: user.name?.split(" ").slice(1).join(" ") || "",
            email: user.email,
            avatar: user.image,
            role: "user", // ✅ DEFAULT ROLE
            emailVerified: true,
            isActive: true,
            loginCount: 1,
            lastLogin: new Date(),
            password: Math.random().toString(36).slice(-16),
          });
        } else {
          existingUser.lastLogin = new Date();
          existingUser.loginCount += 1;
          await existingUser.save();
        }
        // Attach role to user object so jwt callback sees it
        user.role = existingUser.role;
        user.id = existingUser._id.toString();
      }
      return true;
    },

    async jwt({ token, user }) {
      // When user signs in (first time), add role & id
      if (user) {
        token.id = user.id as string;
        token.role = user.role || "user"; // fallback
      }

      // On every request, re-fetch role from DB if needed (optional but safer)
      if (token.email && !token.role) {
        await connectDB();
        const dbUser = await User.findOne({ email: token.email }).select(
          "role",
        );
        if (dbUser) token.role = dbUser.role;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },

  pages: {
    signIn: "/auth/login",
  },

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth(authOptions);

export { GET, POST, auth, signIn, signOut };
