import prisma from "./src/lib/prisma";

async function createTestData() {
  try {
    console.log("Creating test donations and deliveries...");

    // Get all donors, volunteers, and receivers
    const donors = await prisma.donor.findMany();
    const volunteers = await prisma.volunteer.findMany();
    const receivers = await prisma.receiver.findMany();

    console.log(`Found: ${donors.length} donors, ${volunteers.length} volunteers, ${receivers.length} receivers`);

    if (donors.length === 0 || volunteers.length === 0 || receivers.length === 0) {
      console.error("Not enough users created. Please check database.");
      return;
    }

    // Create 20 donations
    const donations = [];
    const foods = ["Rice", "Vegetables", "Fruits", "Bread", "Dal", "Milk", "Oil", "Sugar", "Flour", "Eggs"];
    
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
      console.log(`✓ Donation ${i + 1}: ${donation.food_name} from ${donor.name}`);
    }

    // Create deliveries for pending donations
    const pendingDonations = donations.filter((d) => d.status === "Pending").slice(0, 10);
    
    for (let i = 0; i < pendingDonations.length; i++) {
      const donation = pendingDonations[i];
      const volunteer = volunteers[i % volunteers.length];
      const receiver = receivers[i % receivers.length];

      const delivery = await prisma.delivery.create({
        data: {
          donation_id: donation.donation_id,
          volunteer_id: volunteer.volunteer_id,
          receiver_id: receiver.receiver_id,
          delivery_status: "Pending",
          delivery_time: new Date(Date.now() + (i + 1) * 12 * 60 * 60 * 1000),
        },
      });
      console.log(`✓ Delivery ${i + 1}: ${donation.food_name} → ${receiver.organization_name} (Pending)`);
    }

    console.log("\n✅ All test data created successfully!");
    console.log(`📊 Summary:`);
    console.log(`   - ${donations.length} Donations created`);
    console.log(`   - ${pendingDonations.length} Pending Deliveries created`);

  } catch (error) {
    console.error("Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestData();
