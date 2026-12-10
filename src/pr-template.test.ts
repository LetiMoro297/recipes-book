import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const template = readFileSync('.github/pull_request_template.md', 'utf8');
const section = (title: string) =>
	template.split(/^## /m).find((s) => s.startsWith(`${title}\n`)) ?? '';

it('starts with the header comment', () => {
	expect(template.split('\n')[0]).toBe('<!-- Draft with `/pr-description`. -->');
});

it.each(['Features', 'Fixes', 'Content', 'Tooling & CI', 'Documentation', 'Process'])(
	'has a %s section with a list item to fill',
	(title) => {
		expect(section(title)).toMatch(/^-[ ]?$/m);
	}
);

it('has a Checklist section with the unchecked CI task', () => {
	expect(section('Checklist')).toContain('- [ ] CI is green');
});

it('has no title and no other level-2 sections, in order', () => {
	expect(template).not.toMatch(/^# /m);
	expect(template.match(/^## .+$/gm)).toEqual([
		'## Features',
		'## Fixes',
		'## Content',
		'## Tooling & CI',
		'## Documentation',
		'## Process',
		'## Checklist'
	]);
});

it('is named in the README as the template of PRs to master', () => {
	const line = readFileSync('README.md', 'utf8')
		.split('\n')
		.find((l) => l.includes('.github/pull_request_template.md'));
	expect(line).toMatch(/`develop` → `master`/);
});
