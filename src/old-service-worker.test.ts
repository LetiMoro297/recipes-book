import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';

it('takes over at once, removes its registration and handles no request', () => {
	const listeners: Record<string, (event: { waitUntil: (p: unknown) => void }) => void> = {};
	const self = {
		addEventListener: (type: string, listener: (typeof listeners)[string]) =>
			(listeners[type] = listener),
		skipWaiting: vi.fn(),
		registration: { unregister: vi.fn(() => 'unregistered') }
	};
	runInNewContext(readFileSync('static/service-worker.js', 'utf8'), { self });
	expect(Object.keys(listeners)).toEqual(['install', 'activate']);

	const waitUntil = vi.fn();
	listeners.install({ waitUntil });
	expect(self.skipWaiting).toHaveBeenCalledOnce();
	listeners.activate({ waitUntil });
	expect(self.registration.unregister).toHaveBeenCalledOnce();
	expect(waitUntil).toHaveBeenCalledWith('unregistered');
});
