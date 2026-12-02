/**
 * @swagger
 * /api/hello:
 *   get:
 *     tags: [General]
 *     summary: Hello endpoint
 *     responses:
 *       200:
 *         description: Success
 */
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ message: "Hello from Simverge Technologies!" });
}
