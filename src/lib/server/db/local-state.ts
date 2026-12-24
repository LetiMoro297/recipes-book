/** The folder of the local D1 data, shared by the site and the commands. */
export const defaultStatePath = () => process.env.D1_STATE_PATH ?? 'data/d1';

/**
 * The id of the D1 database: an online one when `D1_DATABASE_ID` is set (the deploy and the backup set the
 * production one, the staging workflow the staging one), else a placeholder. The emulator names its local file after it, so the site and the commands must use the same one.
 */
export const databaseId = process.env.D1_DATABASE_ID || '00000000-0000-4000-8000-000000000001';
