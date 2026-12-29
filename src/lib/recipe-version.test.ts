import { afterEach, describe, expect, it, vi } from 'vitest';
import { newVersion, sameSeries } from './recipe-version.ts';

describe('recipe version', () => {
	afterEach(() => vi.restoreAllMocks());

	it('starts a new recipe at the first edit of a series from 1 to 1,000,000,000', () => {
		const random = vi.spyOn(Math, 'random').mockReturnValue(0);
		expect(newVersion()).toBe(1_000_001);
		random.mockReturnValue(1 - Number.EPSILON);
		expect(newVersion()).toBe(1_000_000_000_000_001);
		expect(Number.isSafeInteger(newVersion())).toBe(true);
	});

	it('keeps the series through the edits, and tells another one', () => {
		expect(sameSeries(1, 1_000_000)).toBe(true);
		expect(sameSeries(7_000_001, 7_000_003)).toBe(true);
		expect(sameSeries(1, 1_000_001)).toBe(false);
		expect(sameSeries(7_000_001, 8_000_001)).toBe(false);
		expect(sameSeries(undefined, 1)).toBe(false);
	});
});
