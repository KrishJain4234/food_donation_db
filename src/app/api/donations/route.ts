import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "DONOR") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { food_name, quantity, food_type, expiry_time } = body;

    const donor = await prisma.donor.findUnique({
      where: { user_id: session.user.id },
    });

    if (!donor) {
      return NextResponse.json({ message: "Donor profile not found" }, { status: 404 });
    }

    const donation = await prisma.donation.create({
      data: {
        donor_id: donor.donor_id,
        food_name,
        quantity,
        food_type,
        pickup_address: donor.address,
        expiry_time: new Date(expiry_time),
        status: "Pending",
      },
    });

    return NextResponse.json(donation, { status: 201 });
  } catch (error: any) {
    console.error("Donation creation error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
