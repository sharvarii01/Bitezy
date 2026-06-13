import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { mockDbClient, seedMockDb } from './mockDb';

let realPrisma: any = null;
let useMock = true;

// Initialize mock DB data on load
seedMockDb();

if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('postgresql')) {
  try {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 1000, // Short timeout to fail fast
    });
    
    const adapter = new PrismaPg(pool);
    realPrisma = new PrismaClient({ adapter });
    useMock = false;
    console.log('Database Gateway: PostgreSQL config loaded. Probe active.');
  } catch (e) {
    console.warn('Database Gateway: Could not configure Postgres client, using mock DB.', e);
    useMock = true;
  }
} else {
  console.log('Database Gateway: No Postgres URL config found. Operating in local sandbox mock database mode.');
  useMock = true;
}

// Proxy wrapper around database queries to enable dynamic failover
const createModelProxy = (tableName: string) => {
  return new Proxy({}, {
    get(target, method: string) {
      return async (...args: any[]) => {
        if (!useMock && realPrisma) {
          try {
            // Attempt query on PostgreSQL database
            const model = (realPrisma as any)[tableName];
            if (model && model[method]) {
              return await model[method](...args);
            }
          } catch (error: any) {
            const errMsg = error.message || '';
            const errStack = error.stack || '';
            const errCode = error.code || '';
            
            // Check if connection error (unable to reach server, network socket closed, etc.)
            const isConnectionError = 
              errCode === 'ECONNREFUSED' ||
              errCode.startsWith('P10') ||
              errMsg.includes('P1001') || 
              errMsg.includes('ECONNREFUSED') || 
              errMsg.includes('reach database') ||
              errMsg.includes('connect') ||
              errMsg.includes('Pool') ||
              errMsg.includes('adapter') ||
              errStack.includes('ECONNREFUSED') ||
              errStack.includes('P1001') ||
              errStack.includes('reach database');

            if (isConnectionError) {
              console.warn(`[DB FAILOVER] PostgreSQL is offline. Falling back to local Mock database. Error Code: ${errCode}, Msg: ${errMsg}`);
              useMock = true; // Permanently switch to mock for this session
              
              // Fallback: Perform CRUD query on local JSON file immediately
              const mockModel = (mockDbClient as any)[tableName];
              if (mockModel && mockModel[method]) {
                return mockModel[method](...args);
              }
            } else {
              // Re-throw queries structure syntax/validation errors
              throw error;
            }
          }
        }
        
        // Fallback: Perform CRUD query on local JSON file
        const mockModel = (mockDbClient as any)[tableName];
        if (!mockModel || !mockModel[method]) {
          throw new Error(`Method ${method} is not implemented on mock table ${tableName}`);
        }
        return mockModel[method](...args);
      };
    }
  });
};

// Export dynamic self-healing proxy
export const db: any = new Proxy({}, {
  get(target, prop: string) {
    if (prop === '$connect' || prop === '$disconnect') {
      return async () => {};
    }
    return createModelProxy(prop);
  }
});

export const getDatabaseMode = () => (useMock ? 'mock' : 'postgres');
