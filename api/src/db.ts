import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://realty:realty_secret@localhost:5432/realty_automation',
});
