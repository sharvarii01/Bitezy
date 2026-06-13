import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

async function run() {
  process.env.DATABASE_URL = "postgresql://postgres:postgrespassword@localhost:5432/bitezy?schema=public";
  console.log('Testing connection to:', process.env.DATABASE_URL);
  
  try {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 1000,
    });
    const adapter = new PrismaPg(pool);
    const prisma = new PrismaClient({ adapter });
    
    console.log('Attempting Prisma query...');
    await prisma.foodItem.findMany();
    console.log('Success (Postgres is online!)');
  } catch (error: any) {
    console.log('--- ERROR TRACE ---');
    console.log('Type:', error.constructor.name);
    console.log('Message:', error.message);
    console.log('Code:', error.code);
    console.log('Stack:', error.stack);
  }
}

run();
