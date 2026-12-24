import { expect, it } from 'vitest';
import { authorName } from './author.ts';

it.each([
	['Maria Grazia', 'Maria Grazia Rossi', 'Maria Grazia'],
	[null, 'Anna Rossi', 'Anna'],
	['  ', ' Anna  Rossi ', 'Anna'],
	['a@example.com', 'Anna Rossi', 'Anna'],
	[null, 'anna@example.com', 'Utente senza nome'],
	[null, '  ', 'Utente senza nome']
])('given name %j and name %j sign as %s', (givenName, name, author) => {
	expect(authorName({ givenName, name })).toBe(author);
});
