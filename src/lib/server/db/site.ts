import { env } from 'cloudflare:workers';
import { createDb } from './index.ts';

/** The database of the running site. Commands and tests use `local.ts`: this module only loads in the site. */
export const getDb = () => createDb(env.DB);
