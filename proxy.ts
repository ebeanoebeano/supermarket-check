// middleware.ts or app/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/app/lib/auth"; // your auth export

export default async function middleware(request: NextRequest) {
  const session = await auth();

  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    if (!session?.user) {
      // Not logged in → redirect to login
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }

    // Logged in → check role
    if (session.user.role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }

    // Normal user → allow /dashboard
    return NextResponse.next();
  }

  // All other routes → proceed
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/admin/:path*"],
};
