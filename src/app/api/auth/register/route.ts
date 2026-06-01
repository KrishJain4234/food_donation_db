import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum([Role.ADMIN, Role.DONOR, Role.VOLUNTEER, Role.RECEIVER]),
  phone: z.string().min(10, "Phone number is required"),
  // Specific fields
  address: z.string().optional(), // for Donor
  organization_name: z.string().optional(), // for Receiver
  location: z.string().optional(), // for Receiver
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsedData = registerSchema.safeParse(body);

    if (!parsedData.success) {
      return NextResponse.json(
        { message: "Invalid data", errors: parsedData.error.errors },
        { status: 400 }
      );
    }

    const { name, email, password, role, phone, address, organization_name, location } = parsedData.data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        email,
        name: role === Role.RECEIVER ? (organization_name || name) : name,
        password: hashedPassword,
        role,
      },
    });

    // Create the specific profile based on role
    if (role === Role.DONOR) {
      await prisma.donor.create({
        data: {
          user_id: newUser.id,
          name,
          email,
          phone,
          address: address || "",
        },
      });
    } else if (role === Role.VOLUNTEER) {
      await prisma.volunteer.create({
        data: {
          user_id: newUser.id,
          name,
          email,
          phone,
          status: "Available",
        },
      });
    } else if (role === Role.RECEIVER) {
      await prisma.receiver.create({
        data: {
          user_id: newUser.id,
          organization_name: organization_name || name,
          contact_person: name,
          email,
          phone,
          location: location || "",
        },
      });
    }

    return NextResponse.json(
      { message: "User registered successfully" },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error?.message || error);
    return NextResponse.json(
      { message: error?.message || "Something went wrong during registration" },
      { status: 500 }
    );
  }
}
