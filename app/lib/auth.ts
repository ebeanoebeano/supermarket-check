import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";

export const { handlers, auth, signIn, signOut } = NextAuth(authOptions);

export interface AuthUser {
  id: string;
  role: "user" | "admin";
}

export async function getCurrentUser(
  req: NextRequest,
  role: "user" | "admin" = "user",
): Promise<AuthUser | null> {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return null;

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "secret",
    ) as AuthUser;
    if (role === "admin" && decoded.role !== "admin") return null;
    return decoded;
  } catch {
    return null;
  }
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export function errorResponse(message: string, status = 500) {
  return NextResponse.json({ error: message }, { status });
}
