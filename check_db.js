const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const acts = await prisma.activity.findMany({
    orderBy: { created_at: 'desc' },
    take: 3
  });
  console.log(acts);
}

main().finally(() => prisma.$disconnect());
