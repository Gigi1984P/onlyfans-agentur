import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL!;
console.log('Connecting to:', connectionString.replace(/:([^@]+)@/, ':****@'));

// For queries
const client = postgres(connectionString, { prepare: false });
export const db = drizzle(client, { schema });

// For migrations
const migrationClient = postgres(connectionString, { max: 1 });
export const migrationDb = drizzle(migrationClient, { schema });
