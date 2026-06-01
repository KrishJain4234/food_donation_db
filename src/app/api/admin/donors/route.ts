import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const donors = await prisma.donor.findMany({
      include: {
        user: {
          select: { email: true, createdAt: true },
        },
        donations: {
          select: { donation_id: true, status: true },
        },
      },
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json(donors);
  } catch (error) {
    console.error("Donors error:", error);
    return NextResponse.json({ message: "Error fetching donors" }, { status: 500 });
  }
}
