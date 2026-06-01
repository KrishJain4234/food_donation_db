import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function setupDatabase() {
  try {
    console.log("🔧 Starting database setup...\n");

    // Test connection
    console.log("1️⃣  Testing database connection...");
    const userCount = await prisma.user.count();
    console.log(`✓ Connection successful! Current users: ${userCount}\n`);

    // Clear existing data
    if (userCount > 0) {
      console.log("2️⃣  Clearing existing data...");
      await prisma.delivery.deleteMany();
      await prisma.donation.deleteMany();
      await prisma.volunteer.deleteMany();
      await prisma.receiver.deleteMany();
      await prisma.donor.deleteMany();
      await prisma.user.deleteMany();
      console.log("✓ Data cleared\n");
    }

    // Create test users
    console.log("3️⃣  Creating test users...");
    const passwordHash = await bcrypt.hash("password123", 10);

    // Admin
    const admin = await prisma.user.create({
      data: {
        email: "admin@fooddonation.com",
        password: passwordHash,
        name: "Admin User",
        role: "ADMIN",
      },
    });
    console.log(`✓ Admin created: ${admin.email}`);

    // Donor
    const donor = await prisma.user.create({
      data: {
        email: "donor1@example.com",
        password: passwordHash,
        name: "John Donor",
        role: "DONOR",
        donor: {
          create: {
            name: "John Donor",
            email: "donor1@example.com",
            phone: "+919876543210",
            address: "Mumbai, India",
          },
        },
      },
    });
    console.log(`✓ Donor created: ${donor.email}`);

    // Volunteer
    const volunteer = await prisma.user.create({
      data: {
        email: "volunteer1@example.com",
        password: passwordHash,
        name: "Alice Volunteer",
        role: "VOLUNTEER",
        volunteer: {
          create: {
            name: "Alice Volunteer",
            email: "volunteer1@example.com",
            phone: "+919876543211",
            status: "Available",
          },
        },
      },
    });
    console.log(`✓ Volunteer created: ${volunteer.email}`);

    // Receiver (NGO)
    const receiver = await prisma.user.create({
      data: {
        email: "ngo1@example.com",
        password: passwordHash,
        name: "Hope Foundation",
        role: "RECEIVER",
        receiver: {
          create: {
            organization_name: "Hope Foundation",
            contact_person: "Bob NGO",
            email: "ngo1@example.com",
            phone: "+919876543212",
            location: "Delhi, India",
          },
        },
      },
    });
    console.log(`✓ Receiver created: ${receiver.email}\n`);

    console.log("✅ Database setup completed successfully!\n");
    console.log("📝 Test Credentials:");
    console.log("   Admin:     admin@fooddonation.com / password123");
    console.log("   Donor:     donor1@example.com / password123");
    console.log("   Volunteer: volunteer1@example.com / password123");
    console.log("   NGO:       ngo1@example.com / password123\n");
  } catch (error: any) {
    console.error("❌ Setup Error:", error.message);
    if (error.code === "P1000") {
      console.error(
        "\n⚠️  Cannot connect to database. Please ensure:"
      );
      console.error("   1. PostgreSQL is running");
      console.error("   2. Database 'food_donation_db' exists");
      console.error("   3. Connection string is correct in .env");
    }
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

setupDatabase();
