import prisma from "./src/lib/prisma";
import bcrypt from "bcryptjs";

async function createAllData() {
  try {
    console.log("🚀 Creating test data...\n");

    // Create 10 Donors
    console.log("Creating 10 Donors...");
    for (let i = 1; i <= 10; i++) {
      const user = await prisma.user.create({
        data: {
          email: `donor${i}@test.com`,
          name: `Donor ${i}`,
          password: await bcrypt.hash("Pass@12345", 10),
          role: "DONOR",
        },
      });

      await prisma.donor.create({
        data: {
          user_id: user.id,
          name: `Donor ${i}`,
          email: `donor${i}@test.com`,
          phone: `555-100${String(i).padStart(2, "0")}`,
          address: `${i * 100} Donor Street, City ${i}`,
        },
      });
      console.log(`  ✓ Donor ${i}: donor${i}@test.com`);
    }

    // Create 10 Volunteers
    console.log("\nCreating 10 Volunteers...");
    for (let i = 1; i <= 10; i++) {
      const user = await prisma.user.create({
        data: {
          email: `volunteer${i}@test.com`,
          name: `Volunteer ${i}`,
          password: await bcrypt.hash("Pass@12345", 10),
          role: "VOLUNTEER",
        },
      });

      await prisma.volunteer.create({
        data: {
          user_id: user.id,
          name: `Volunteer ${i}`,
          email: `volunteer${i}@test.com`,
          phone: `555-200${String(i).padStart(2, "0")}`,
          status: "Available",
        },
      });
      console.log(`  ✓ Volunteer ${i}: volunteer${i}@test.com`);
    }

    // Create 10 Receivers
    console.log("\nCreating 10 Receivers (NGOs)...");
    for (let i = 1; i <= 10; i++) {
      const user = await prisma.user.create({
        data: {
          email: `ngo${i}@test.com`,
          name: `NGO Contact ${i}`,
          password: await bcrypt.hash("Pass@12345", 10),
          role: "RECEIVER",
        },
      });

      await prisma.receiver.create({
        data: {
          user_id: user.id,
          organization_name: `NGO Organization ${i}`,
          contact_person: `NGO Contact ${i}`,
          email: `ngo${i}@test.com`,
          phone: `555-300${String(i).padStart(2, "0")}`,
          location: `City ${i}, Region ${i}`,
        },
      });
      console.log(`  ✓ Receiver ${i}: ${`NGO Organization ${i}`}`);
    }

    // Get all created users
    const donors = await prisma.donor.findMany();
    const volunteers = await prisma.volunteer.findMany();
    const receivers = await prisma.receiver.findMany();

    // Create 20 Donations
    console.log("\nCreating 20 Donations...");
    const foods = ["Rice", "Vegetables", "Fruits", "Bread", "Dal", "Milk", "Oil", "Sugar", "Flour", "Eggs"];
    const donations = [];

    for (let i = 0; i < 20; i++) {
      const donor = donors[i % donors.length];
      const donation = await prisma.donation.create({
        data: {
          donor_id: donor.donor_id,
          food_name: foods[i % foods.length],
          quantity: `${(i % 5) + 1} bags`,
          food_type: "Non-Perishable",
          pickup_address: donor.address,
          expiry_time: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000),
          status: i < 15 ? "Pending" : i < 18 ? "Assigned" : "Picked_Up",
        },
      });
      donations.push(donation);
      console.log(`  ✓ Donation ${i + 1}: ${donation.food_name} (${donation.status})`);
    }

    // Create 15 Pending Deliveries
    console.log("\nCreating 15 Pending Deliveries...");
    const pendingDonations = donations.filter((d) => d.status === "Pending").slice(0, 15);

    for (let i = 0; i < pendingDonations.length; i++) {
      const donation = pendingDonations[i];
      const volunteer = volunteers[i % volunteers.length];
      const receiver = receivers[i % receivers.length];

      await prisma.delivery.create({
        data: {
          donation_id: donation.donation_id,
          volunteer_id: volunteer.volunteer_id,
          receiver_id: receiver.receiver_id,
          delivery_status: "Pending",
          delivery_time: new Date(Date.now() + (i + 1) * 12 * 60 * 60 * 1000),
        },
      });
      console.log(`  ✓ Delivery ${i + 1}: ${donation.food_name} → ${receiver.organization_name}`);
    }

    console.log("\n✅ All test data created successfully!\n");
    console.log("📊 SUMMARY:");
    console.log(`   • 10 Donors created`);
    console.log(`   • 10 Volunteers created`);
    console.log(`   • 10 Receivers (NGOs) created`);
    console.log(`   • 20 Donations created (15 Pending, 3 Assigned, 2 Picked_Up)`);
    console.log(`   • 15 Pending Deliveries created\n`);

  } catch (error) {
    console.error("Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createAllData();
