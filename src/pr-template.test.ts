import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const template = readFileSync('.github/pull_request_template.md', 'utf8');
const section = (title: string) =>
	template.split(/^## /m).find((s) => s.startsWith(`${title}\n`)) ?? '';

it('starts with the header comment', () => {
	expect(template.split('\n')[0]).toBe('<!-- Draft with `/pr-description`. -->');
});

it('has a What changes for users section with a guidance comment and no list item', () => {
	expect(section('What changes for users')).toMatch(/<!--.+-->/);
	expect(section('What changes for users')).not.toMatch(/^-/m);
});

it('has an Other changes section with a list item to fill', () => {
	expect(section('Other changes')).toMatch(/^-[ ]?$/m);
});

it('has a Checklist section with the unchecked CI task', () => {
	expect(section('Checklist')).toContain('- [ ] CI is green');
});

it('has no title and no other level-2 sections, in order', () => {
	expect(template).not.toMatch(/^# /m);
	expect(template.match(/^## .+$/gm)).toEqual([
		'## What changes for users',
		'## Other changes',
		'## Checklist'
	]);
});

it('is named in docs/conventions.md as the template of PRs to master', () => {
	const line = readFileSync('docs/conventions.md', 'utf8')
		.split('\n')
		.find((l) => l.includes('.github/pull_request_template.md'));
	expect(line).toMatch(/`develop` → `master`/);
});
