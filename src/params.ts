import { defineParams } from '@sveltejs/kit/params';
import { addKindOf, listOf, sections } from './lib/urls.ts';

export const params = defineParams({
	section: (param) => (Object.values<string>(sections).includes(param) ? param : undefined),
	addKind: (param) => (addKindOf(param) ? param : undefined),
	entryList: (param) => (listOf(param) ? param : undefined),
	entryNumber: (param) => (/^[1-9]\d{0,2}$/.test(param) ? param : undefined)
});
