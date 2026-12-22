import { describe, expect, it } from 'vitest';
import { isId } from '../server/content/validate.ts';
import { idFromName } from './id.ts';

describe('idFromName', () => {
	it.each([
		["Pasta all'uovo", 'pasta-all-uovo'],
		['Crème brûlée', 'creme-brulee'],
		['  Farina 00  ', 'farina-00'],
		['Tè (verde)', 'te-verde'],
		['!!!', ''],
		['Àà--Ç 1/2', 'aa-c-1-2'],
		['', '']
	])('%s → %s', (name, id) => {
		expect(idFromName(name)).toBe(id);
		if (id) expect(isId(id)).toBe(true);
	});
});
