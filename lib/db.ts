import { neon } from '@neondatabase/serverless';
export function sql(){if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL is not configured. Add your Neon connection string.');return neon(process.env.DATABASE_URL)}
