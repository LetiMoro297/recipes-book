/** Runs the command given as arguments with the environment of `tools-env.ts`, in the same terminal. */
import '../src/lib/server/db/tools-env.ts';
import { spawnSync } from 'node:child_process';

const [command, ...args] = process.argv.slice(2);
const { status, error } = spawnSync(command, args, { stdio: 'inherit' });
if (error) throw error;
process.exitCode = status ?? 1;
