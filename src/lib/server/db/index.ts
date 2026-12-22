import type { D1Database } from '@cloudflare/workers-types';
import { drizzle } from 'drizzle-orm/d1';

/** Drizzle on a D1 binding. */
export const createDb = (binding: D1Database) => drizzle(binding);

export type Db = ReturnType<typeof createDb>;
