import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const receivers = await prisma.receiver.findMany({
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

    return NextResponse.json(receivers);
  } catch (error) {
    console.error("Receivers error:", error);
    return NextResponse.json({ message: "Error fetching receivers" }, { status: 500 });
  }
}
