import { Role, DonationStatus, DeliveryStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import prisma from '../src/lib/prisma';

const indianNames = [
  'Aarav', 'Vihaan', 'Vivaan', 'Ananya', 'Diya', 'Advik', 'Kabir', 'Anaya',
  'Aaradhya', 'Ojas', 'Zara', 'Aryan', 'Kavya', 'Dhruv', 'Riya', 'Rohan',
  'Rudra', 'Neha', 'Ishaan', 'Isha', 'Ayaan', 'Aarohi', 'Dev', 'Mira',
  'Aditya', 'Sara', 'Arjun', 'Saanvi', 'Rishi', 'Tara', 'Krishna', 'Jiya',
  'Yash', 'Pari', 'Rahul', 'Myra', 'Karan', 'Kriti', 'Amit', 'Pooja',
  'Vikram', 'Rachita', 'Kunal', 'Sneha', 'Nikhil', 'Simran', 'Sanjay', 'Tanvi',
  'Rajesh', 'Priya', 'Deepak', 'Meera', 'Suresh', 'Kiran', 'Ramesh', 'Aarti'
];

const indianLocations = [
  'Andheri, Mumbai', 'Bandra, Mumbai', 'Juhu, Mumbai', 'Colaba, Mumbai',
  'Koramangala, Bangalore', 'Indiranagar, Bangalore', 'Whitefield, Bangalore',
  'Jayanagar, Bangalore', 'Connaught Place, Delhi', 'Vasant Kunj, Delhi',
  'Hauz Khas, Delhi', 'Karol Bagh, Delhi', 'Gachibowli, Hyderabad',
  'Banjara Hills, Hyderabad', 'Jubilee Hills, Hyderabad', 'HITEC City, Hyderabad',
  'Salt Lake City, Kolkata', 'Park Street, Kolkata', 'New Town, Kolkata',
  'Alipore, Kolkata', 'Anna Nagar, Chennai', 'T Nagar, Chennai',
  'Adyar, Chennai', 'Velachery, Chennai', 'Kothrud, Pune', 'Viman Nagar, Pune',
  'Kalyani Nagar, Pune', 'Hinjewadi, Pune'
];

const foodItems = [
  'Rice and Dal', 'Roti and Sabzi', 'Biryani', 'Pulao', 'Idli and Sambar',
  'Dosa and Chutney', 'Khichdi', 'Rajma Chawal', 'Chole Bhature',
  'Mixed Vegetables', 'Paneer Tikka', 'Chicken Curry', 'Chapati',
  'Puri Bhaji', 'Upma', 'Poha', 'Fruits (Bananas, Apples)',
  'Biscuits and Chai', 'Sandwiches', 'Bread and Butter'
];

const orgNames = [
  'Hope Foundation', 'Helping Hands NGO', 'Food for All', 'Smile Trust',
  'Care India', 'Save the Children', 'Annapurna Society', 'Jeevan Daan',
  'Pratham Foundation', 'Udaan Welfare', 'Akshaya Patra', 'Robin Hood Army',
  'Feeding India', 'Goonj', 'GiveIndia', 'CRY India', 'Sewa International',
  'Asha for Education', 'Nanhi Kali', 'Bhumi', 'Katha', 'Oxfam India',
  'Narmada Bachao Andolan', 'Helpage India', 'Sammaan Foundation'
];

function getRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  console.log('Starting seed...');

  // Clean up
  await prisma.delivery.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.volunteer.deleteMany();
  await prisma.receiver.deleteMany();
  await prisma.donor.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Admin
  await prisma.user.create({
    data: {
      email: 'admin@fooddonation.com',
      password: passwordHash,
      name: 'Admin User',
      role: Role.ADMIN,
    }
  });

  // 2. Donors (50)
  const donors = [];
  for (let i = 0; i < 50; i++) {
    const name = getRandom(indianNames);
    const user = await prisma.user.create({
      data: {
        email: `donor${i + 1}@example.com`,
        password: passwordHash,
        name: name,
        role: Role.DONOR,
        donor: {
          create: {
            name: name,
            email: `donor${i + 1}@example.com`,
            phone: `+9198${getRandomInt(10000000, 99999999)}`,
            address: getRandom(indianLocations),
          }
        }
      },
      include: { donor: true }
    });
    if (user.donor) donors.push(user.donor);
  }

  // 3. Volunteers (20)
  const volunteers = [];
  for (let i = 0; i < 20; i++) {
    const name = getRandom(indianNames);
    const user = await prisma.user.create({
      data: {
        email: `volunteer${i + 1}@example.com`,
        password: passwordHash,
        name: name,
        role: Role.VOLUNTEER,
        volunteer: {
          create: {
            name: name,
            email: `volunteer${i + 1}@example.com`,
            phone: `+9197${getRandomInt(10000000, 99999999)}`,
            status: 'Available',
          }
        }
      },
      include: { volunteer: true }
    });
    if (user.volunteer) volunteers.push(user.volunteer);
  }

  // 4. Receivers (25)
  const receivers = [];
  for (let i = 0; i < 25; i++) {
    const name = getRandom(indianNames);
    const orgName = orgNames[i] || `NGO ${i}`;
    const user = await prisma.user.create({
      data: {
        email: `ngo${i + 1}@example.com`,
        password: passwordHash,
        name: orgName,
        role: Role.RECEIVER,
        receiver: {
          create: {
            organization_name: orgName,
            contact_person: name,
            email: `ngo${i + 1}@example.com`,
            phone: `+9196${getRandomInt(10000000, 99999999)}`,
            location: getRandom(indianLocations),
          }
        }
      },
      include: { receiver: true }
    });
    if (user.receiver) receivers.push(user.receiver);
  }

  // 5. Donations (250)
  const donations = [];
  const statuses = [DonationStatus.Pending, DonationStatus.Assigned, DonationStatus.Picked_Up, DonationStatus.Delivered, DonationStatus.Cancelled];
  
  for (let i = 0; i < 250; i++) {
    const donor = getRandom(donors);
    const status = getRandom(statuses);
    const createdDaysAgo = getRandomInt(0, 30);
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - createdDaysAgo);
    
    const expiryTime = new Date(createdAt);
    expiryTime.setHours(expiryTime.getHours() + getRandomInt(12, 48));

    const donation = await prisma.donation.create({
      data: {
        donor_id: donor.donor_id,
        food_name: getRandom(foodItems),
        quantity: `${getRandomInt(10, 100)} kgs`,
        food_type: getRandom(['Cooked Food', 'Raw Groceries', 'Packaged Food', 'Fruits & Veggies']),
        pickup_address: donor.address,
        expiry_time: expiryTime,
        status: status,
        created_at: createdAt,
      }
    });
    donations.push(donation);
  }

  // 6. Deliveries (250) - Create deliveries for all non-pending donations
  const assignedDonations = donations.filter(d => d.status !== DonationStatus.Pending && d.status !== DonationStatus.Cancelled);
  
  for (const donation of assignedDonations) {
    const volunteer = getRandom(volunteers);
    const receiver = getRandom(receivers);
    
    let deliveryStatus = DeliveryStatus.Pending;
    if (donation.status === DonationStatus.Picked_Up) deliveryStatus = DeliveryStatus.In_Transit;
    if (donation.status === DonationStatus.Delivered) deliveryStatus = DeliveryStatus.Delivered;

    const deliveryTime = deliveryStatus === DeliveryStatus.Delivered ? new Date(donation.created_at.getTime() + 1000 * 60 * 60 * 2) : null;

    await prisma.delivery.create({
      data: {
        donation_id: donation.donation_id,
        volunteer_id: volunteer.volunteer_id,
        receiver_id: receiver.receiver_id,
        delivery_status: deliveryStatus,
        delivery_time: deliveryTime,
        created_at: donation.created_at,
      }
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
