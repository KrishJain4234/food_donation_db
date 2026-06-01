import prisma from "./src/lib/prisma";

async function test() {
  try {
    const userCount = await prisma.user.count();
    const donorCount = await prisma.donor.count();
    const volunteerCount = await prisma.volunteer.count();
    const receiverCount = await prisma.receiver.count();
    
    console.log("✓ PostgreSQL Database Connected!");
    console.log("📊 Database Stats:");
    console.log(`   Users: ${userCount}`);
    console.log(`   Donors: ${donorCount}`);
    console.log(`   Volunteers: ${volunteerCount}`);
    console.log(`   Receivers (NGOs): ${receiverCount}`);
  } catch (error: any) {
    console.error("✗ Database Error:", error.message);
  } finally {
    process.exit(0);
  }
}

test();
