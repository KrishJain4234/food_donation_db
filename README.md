# Food Donation Tracking System

A full-stack, production-ready web application designed to connect food donors, volunteers, and receivers (NGOs) to track food donations seamlessly.

Designed with a playful, modern **Neo-Brutalism** aesthetic.

## Features
- **Role-Based Access Control**: Admin, Donor, Volunteer, Receiver dashboards.
- **Next.js 15 App Router** for Server Components and optimal performance.
- **PostgreSQL + Prisma ORM** for strong typing and data integrity.
- **Credentials Authentication** via Auth.js (NextAuth v5).
- **Zod & React Hook Form** for strict validation.
- **Recharts** for Admin Analytics.
- **Neo-Brutalism Design System** utilizing Tailwind CSS v4 & shadcn/ui.

---

## 🛠️ Installation Guide

Follow these steps to run the project locally. 
*(Assuming PostgreSQL is already installed on your machine and Node.js is installed)*

### 1. Configure the Database
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Update the `DATABASE_URL` in `.env` with your actual PostgreSQL credentials:
   ```env
   DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/food_donation_db"
   ```
3. Make sure to create the database in PostgreSQL if it doesn't exist:
   ```sql
   CREATE DATABASE food_donation_db;
   ```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Prisma & Seed Data
Push the Prisma schema to your database and generate the Prisma Client:
```bash
npx prisma db push
npx prisma generate
```

Seed the database with realistic sample data (50 Donors, 20 Volunteers, 25 Receivers, 250 Donations, etc.):
```bash
npm run prisma seed
```

### 4. Start the Application
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Default Seed User
After running the seed script, you can log in as Admin to see the analytics overview:
- **Email**: `admin@fooddonation.com`
- **Password**: `password123`

Other generated users (`donor1@example.com`, `volunteer1@example.com`, `ngo1@example.com`) all have the password `password123`.

## Tech Stack
- Next.js 15
- React 19
- Tailwind CSS v4
- shadcn/ui
- Prisma ORM
- PostgreSQL
- Auth.js (NextAuth v5 beta)
- Recharts
- TypeScript
1. See All Users:
SELECT * FROM "User" ORDER BY "createdAt" DESC;

See All Donors:
SELECT * FROM "Donor" ORDER BY created_at DESC;

 See All Volunteers:
 SELECT * FROM "Volunteer" ORDER BY created_at DESC;

  See All Receivers (NGOs):
  SELECT * FROM "Receiver" ORDER BY created_at DESC;

  See Recent Signups (Last 10):
  SELECT id, email, name, role, "createdAt" FROM "User" ORDER BY "createdAt" DESC LIMIT 10;

  Count Users by Role:
  SELECT role, COUNT(*) as total FROM "User" GROUP BY role;

  See Detailed Donor Info:
  SELECT d.donor_id, d.name, d.email, d.phone, d.address, d.created_at,
       u.email as user_email, u.role
FROM "Donor" d
JOIN "User" u ON d.user_id = u.id
ORDER BY d.created_at DESC;