import { createInterface } from 'node:readline';
import type { Readable, Writable } from 'node:stream';

/** The input and output of the command. `ask` gives the next answer, or `null` when the input has ended. */
export type Io = {
	ask(prompt: string): Promise<string | null>;
	write(text: string): void;
	/** Messages of failures, on the standard error. */
	error(text: string): void;
};

/**
 * The terminal's `Io`, over `node:readline`: stdin and stdout by default. Ctrl+D and Ctrl+C end the input, and
 * `ask` then gives `null`. `close` releases the input.
 */
export function terminalIo(
	input: Readable = process.stdin,
	output: Writable = process.stdout,
	errors: Writable = process.stderr
): Io & { close(): void } {
	const rl = createInterface({ input, output });
	const lines: string[] = [];
	const waiting: ((line: string | null) => void)[] = [];
	let ended = false;
	rl.on('line', (line) => {
		const next = waiting.shift();
		if (next) next(line);
		else lines.push(line);
	});
	rl.on('close', () => {
		ended = true;
		for (const next of waiting.splice(0)) next(null);
	});
	rl.on('SIGINT', () => rl.close());
	return {
		ask(prompt) {
			if (!ended) {
				rl.setPrompt(prompt);
				rl.prompt();
			}
			const line = lines.shift();
			if (line !== undefined) return Promise.resolve(line);
			if (ended) return Promise.resolve(null);
			return new Promise((resolve) => waiting.push(resolve));
		},
		write: (text) => output.write(`${text}\n`),
		error: (text) => errors.write(`${text}\n`),
		close: () => rl.close()
	};
}
