import 'dotenv/config';
import { config } from 'dotenv';
config({ path: '.env.local' });
import postgres from 'postgres';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL fehlt');
  process.exit(1);
}

const client = postgres(DATABASE_URL, { prepare: false, connect_timeout: 10 });

async function testConnection() {
  try {
    const result = await client`SELECT version()`;
    console.log('Verbindung erfolgreich!');
    console.log('PostgreSQL Version:', result[0].version);
    await client.end();
  } catch (error: any) {
    console.error('Verbindungsfehler:', error.message);
    process.exit(1);
  }
}

testConnection();
