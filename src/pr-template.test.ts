import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const template = readFileSync('.github/pull_request_template.md', 'utf8');
const section = (title: string) =>
	template.split(/^## /m).find((s) => s.startsWith(`${title}\n`)) ?? '';

it('has a Sessions section with a comment and a list item to fill', () => {
	const body = section('Sessions');
	expect(body).toMatch(/<!--.*one line per session merged into `develop` since the last PR.*-->/i);
	expect(body).toMatch(/^-[ ]?$/m);
});

it('has a Checklist section with the unchecked CI task', () => {
	expect(section('Checklist')).toContain('- [ ] CI is green');
});

it('has no title and no other level-2 sections', () => {
	expect(template).not.toMatch(/^# /m);
	expect(template.match(/^## .+$/gm)).toEqual(['## Sessions', '## Checklist']);
});

it('is named in the README as the template of PRs to master', () => {
	const line = readFileSync('README.md', 'utf8')
		.split('\n')
		.find((l) => l.includes('.github/pull_request_template.md'));
	expect(line).toMatch(/`develop` → `master`/);
});
