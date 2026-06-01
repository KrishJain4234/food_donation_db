#!/usr/bin/env node
require("dotenv").config();

const { exec } = require("child_process");
const { promisify } = require("util");

const execAsync = promisify(exec);

async function runCommands() {
  const commands = [
    {
      name: "Generate Prisma Client",
      cmd: "npx prisma generate",
    },
    {
      name: "Seed Database",
      cmd: "npx prisma db seed",
    },
    {
      name: "Setup Test Users",
      cmd: "npx tsx setup-db.ts",
    },
    {
      name: "Verify Database",
      cmd: "npx tsx test-db.ts",
    },
  ];

  for (const { name, cmd } of commands) {
    try {
      console.log(`\n⏳ ${name}...`);
      const { stdout, stderr } = await execAsync(cmd, {
        cwd: process.cwd(),
      });
      if (stdout) console.log(stdout);
      if (stderr) console.error(stderr);
      console.log(`✅ ${name} completed`);
    } catch (error) {
      console.error(`❌ ${name} failed:`, error.message);
    }
  }

  console.log("\n✨ Setup complete! You can now login with:");
  console.log("   Email: admin@fooddonation.com");
  console.log("   Password: password123");
}

runCommands().catch(console.error);
