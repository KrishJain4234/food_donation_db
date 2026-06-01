import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const volunteers = await prisma.volunteer.findMany({
      include: {
        user: {
          select: { email: true, createdAt: true },
        },
        deliveries: {
          select: { delivery_id: true },
        },
      },
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json(volunteers);
  } catch (error) {
    console.error("Volunteers error:", error);
    return NextResponse.json({ message: "Error fetching volunteers" }, { status: 500 });
  }
}
