import { sections } from '../lib/urls.ts';

export const match = (param: string) => Object.values<string>(sections).includes(param);
