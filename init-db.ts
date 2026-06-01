import "dotenv/config";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

async function initDatabase() {
  try {
    console.log("🚀 Initializing database...\n");

    // Step 1: Generate Prisma Client
    console.log("1️⃣  Generating Prisma Client...");
    try {
      await execAsync("npx prisma generate");
      console.log("✓ Prisma Client generated\n");
    } catch (error) {
      console.log("ℹ️  Prisma Client may already exist\n");
    }

    // Step 2: Create migration
    console.log("2️⃣  Creating database migrations...");
    try {
      await execAsync(
        'npx prisma migrate dev --name "init" --skip-generate'
      );
      console.log("✓ Migration created\n");
    } catch (error: any) {
      if (
        error.message.includes("already exists") ||
        error.message.includes("migration already exists")
      ) {
        console.log("ℹ️  Migration already exists, skipping...\n");
      } else {
        throw error;
      }
    }

    // Step 3: Seed data
    console.log("3️⃣  Seeding database with test data...");
    try {
      await execAsync("npx prisma db seed");
      console.log("✓ Database seeded\n");
    } catch (error) {
      console.log("ℹ️  Seed may have already been applied\n");
    }

    console.log("✅ Database initialization completed!\n");
  } catch (error: any) {
    console.error("❌ Initialization Error:", error.message);
    process.exit(1);
  }
}

initDatabase();
