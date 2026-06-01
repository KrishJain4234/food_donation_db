import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const users = await prisma.user.count().catch(() => 0);
    const donors = await prisma.donor.count().catch(() => 0);
    const volunteers = await prisma.volunteer.count().catch(() => 0);
    const receivers = await prisma.receiver.count().catch(() => 0);
    const donations = await prisma.donation.count().catch(() => 0);
    const deliveries = await prisma.delivery.count().catch(() => 0);

    return NextResponse.json({
      users,
      donors,
      volunteers,
      receivers,
      donations,
      deliveries,
    });
  } catch (error: any) {
    console.error("Stats error:", error?.message);
    return NextResponse.json(
      { users: 0, donors: 0, volunteers: 0, receivers: 0, donations: 0, deliveries: 0 },
      { status: 200 }
    );
  }
}
