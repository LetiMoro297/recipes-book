import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { actions } from './[kind=addKind]/[step]/+page.server.ts';

vi.mock('cloudflare:workers', () => ({ env: {} }));

const locals = { user: { id: 1, isOwner: false, canAdd: true } };

/** The outcome of the save action: what it returned, or what it threw. */
const post = async (kind: string, step: string, request: Request) => {
	try {
		return await actions.save({ locals, params: { kind, step }, request } as never);
	} catch (thrown) {
		return thrown;
	}
};
const refusal = {
	status: 503,
	data: {
		errors: [{ message: 'Per ora non si può aggiungere: la funzione tornerà presto.' }]
	}
};

describe('save action', () => {
	it('refuses every body with 503, without reading it', async () => {
		const broken = () =>
			new ReadableStream({
				pull: () => {
					throw new Error('broken');
				}
			});
		for (const kind of ['ingrediente', 'ricetta'])
			for (const body of ['not a draft', broken()]) {
				const init = { method: 'POST', body, duplex: 'half' } as RequestInit;
				const request = new Request('http://localhost/', init);
				expect(await post(kind, 'riepilogo', request)).toMatchObject(refusal);
				expect(request.bodyUsed).toBe(false);
			}
	});

	it('is 404 in an unknown place', async () => {
		const request = new Request('http://localhost/', { method: 'POST' });
		expect(await post('piatto', 'riepilogo', request)).toMatchObject({ status: 404 });
		expect(await post('ricetta', 'title', request)).toMatchObject({ status: 404 });
	});
});

it('writes no file and no row: no module of the pages or of the flow can', () => {
	const sources = ['src/routes', 'src/lib/add-content'].flatMap((folder) =>
		readdirSync(folder, { recursive: true, encoding: 'utf8' })
			.filter((name) => /\.(ts|svelte)$/.test(name) && !name.endsWith('.test.ts'))
			.map((name) => join(folder, name))
	);
	expect(sources.length).toBeGreaterThan(10);
	for (const file of sources) {
		const text = readFileSync(file, 'utf8');
		expect(text, file).not.toMatch(/['"](node:)?fs(\/promises)?['"]/);
		expect(text, file).not.toMatch(
			/\bdb\b.*\.(insert|update|delete)\(|getDb\(\)\s*\.|writeContent/
		);
	}
});
