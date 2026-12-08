import { defineParams } from '@sveltejs/kit/params';
import { sections } from './lib/urls.ts';

export const params = defineParams({
	section: (param) => (Object.values<string>(sections).includes(param) ? param : undefined)
});
