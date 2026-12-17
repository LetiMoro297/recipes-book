import { afterEach, describe, expect, it, vi } from 'vitest';

const { goto } = vi.hoisted(() => ({ goto: vi.fn() }));
vi.mock('$app/navigation', () => ({ goto }));
const { goBack, plainClick } = await import('./back.ts');

afterEach(() => {
	vi.unstubAllGlobals();
	vi.clearAllMocks();
});

describe('goBack', () => {
	it('goes back when there is a previous page', () => {
		const back = vi.fn();
		vi.stubGlobal('navigation', { canGoBack: true });
		vi.stubGlobal('history', { back });
		goBack();
		expect(back).toHaveBeenCalledTimes(1);
		expect(goto).not.toHaveBeenCalled();
	});

	it('goes to the home when there is none', () => {
		const back = vi.fn();
		vi.stubGlobal('history', { back });
		vi.stubGlobal('navigation', { canGoBack: false });
		goBack();
		expect(goto).toHaveBeenCalledTimes(1);
		expect(goto).toHaveBeenLastCalledWith('/');
		vi.stubGlobal('navigation', undefined);
		goBack();
		expect(goto).toHaveBeenCalledTimes(2);
		expect(goto).toHaveBeenLastCalledWith('/');
		expect(back).not.toHaveBeenCalled();
	});
});

describe('plainClick', () => {
	const click = (changes: Partial<Parameters<typeof plainClick>[0]> = {}) => ({
		button: 0,
		ctrlKey: false,
		metaKey: false,
		shiftKey: false,
		altKey: false,
		...changes
	});

	it('takes over only plain primary clicks', () => {
		expect([
			plainClick(click()),
			plainClick(click({ ctrlKey: true })),
			plainClick(click({ metaKey: true })),
			plainClick(click({ shiftKey: true })),
			plainClick(click({ altKey: true })),
			plainClick(click({ button: 1 }))
		]).toEqual([true, false, false, false, false, false]);
	});
});
