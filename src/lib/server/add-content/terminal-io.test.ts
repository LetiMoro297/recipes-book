import { PassThrough, Writable } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { terminalIo } from './terminal-io.ts';

describe('terminalIo', () => {
	it('gives each answer in turn, then null once the input has ended', async () => {
		const input = new PassThrough();
		const io = terminalIo(input, new PassThrough(), new PassThrough());
		input.end('primo\ndolce\n');
		expect(await io.ask('Portata? ')).toBe('primo');
		expect(await io.ask('Portata? ')).toBe('dolce');
		expect(await io.ask('Portata? ')).toBeNull();
		io.close();
	});

	it('writes the messages on the standard output and the errors on the error stream', () => {
		const out: string[] = [];
		const err: string[] = [];
		const collect = (list: string[]) =>
			new Writable({
				write(chunk, _encoding, done) {
					list.push(String(chunk));
					done();
				}
			});
		const io = terminalIo(new PassThrough(), collect(out), collect(err));
		io.write('Salvato.');
		io.error('Errore.');
		io.close();
		expect(out.join('')).toBe('Salvato.\n');
		expect(err.join('')).toBe('Errore.\n');
	});
});
