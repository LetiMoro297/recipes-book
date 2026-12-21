import { readContent } from '../content/read.ts';

/**
 * The existing content as the import reads it, photos left out (an empty path names no folder): the one place
 * the core reads files. `errors` are the structural problems, such as a missing folder.
 */
export function readExisting(contentPath: string) {
	return { contentPath, ...readContent(contentPath, '', '') };
}

export type Existing = ReturnType<typeof readExisting>;
