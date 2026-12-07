import { expect, it } from 'vitest';
import { formatErrors } from './errors.ts';

it('prints one line per error ordered by path and line, then the count', () => {
	const text = formatErrors([
		{ path: 'b.yaml', line: 4, message: 'cost wrong' },
		{ path: 'a.yaml', message: 'missing' },
		{ path: 'a.yaml', line: 7, message: 'course wrong' },
		{ path: 'a.yaml', line: 2, message: 'title wrong' }
	]);
	expect(text).toBe(
		[
			'a.yaml: missing',
			'a.yaml:2: title wrong',
			'a.yaml:7: course wrong',
			'b.yaml:4: cost wrong',
			'4 errors: the database was not changed.'
		].join('\n')
	);
});

it('counts one error in the singular', () => {
	expect(formatErrors([{ path: 'a', message: 'm' }])).toMatch(/\n1 error: the database/);
});
