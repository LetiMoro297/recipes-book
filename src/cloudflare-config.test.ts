import { afterEach, describe, expect, it, vi } from 'vitest';

const load = async (id?: string) => {
	vi.resetModules();
	vi.stubEnv('D1_DATABASE_ID', id);
	return (await import('../cloudflare.config.ts')).default;
};

describe('Worker configuration', () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it('Configuration', async () => {
		expect(await load()).toMatchObject({ worker: { workersDev: true, previewUrls: false } });
	});

	it('Database id', async () => {
		const id = '11111111-2222-4333-8444-555555555555';
		expect(await load(id)).toMatchObject({ worker: { env: { DB: { id } } } });
		expect(await load()).toMatchObject({
			worker: { env: { DB: { id: '00000000-0000-4000-8000-000000000001' } } }
		});
	});
});
