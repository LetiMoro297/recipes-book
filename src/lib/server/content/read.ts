import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import type { ContentError } from './errors.ts';
import { idRule, isId } from './validate.ts';
import { listFiles } from './types.ts';
import type { ListName, PhotoFolder, Snapshot } from './types.ts';

const kinds = ['recipes', 'ingredients'] as const;

const stat = (path: string) => {
	try {
		return statSync(path);
	} catch {
		return undefined;
	}
};

/** The non-hidden entries of a folder, by name; none when the folder does not exist. */
const entries = (dir: string) =>
	stat(dir)?.isDirectory()
		? readdirSync(dir, { withFileTypes: true })
				.filter((e) => !e.name.startsWith('.'))
				.sort((a, b) => (a.name < b.name ? -1 : 1))
		: [];

/** Lists the photo files of a folder by kind; only `recipes/` and `ingredients/` may hold them. */
function readPhotos(folder: PhotoFolder, errors: ContentError[]) {
	for (const e of entries(folder.dir)) {
		const kind = kinds.find((k) => k === e.name);
		if (!kind || !e.isDirectory()) {
			errors.push({
				path: join(folder.dir, e.name),
				message: 'photos go in recipes/ or ingredients/'
			});
			continue;
		}
		for (const photo of entries(join(folder.dir, kind))) {
			if (photo.isFile()) folder[kind].push(photo.name);
			else {
				errors.push({
					path: join(folder.dir, kind, photo.name),
					message: 'folders are not allowed here: put the photo file directly in this folder'
				});
			}
		}
	}
}

/** The only code that reads the content and photo folders. Reports structural problems. */
export function readContent(contentPath: string, photosPath: string, inboxPath: string) {
	const errors: ContentError[] = [];
	const snapshot: Snapshot = {
		lists: {},
		recipes: [],
		ingredients: [],
		photos: { dir: photosPath, recipes: [], ingredients: [] },
		inbox: { dir: inboxPath, recipes: [], ingredients: [] }
	};
	if (!stat(contentPath)?.isDirectory()) {
		errors.push({ path: contentPath, message: 'content folder not found' });
		return { snapshot, errors };
	}

	for (const name of Object.keys(listFiles) as ListName[]) {
		const path = join(contentPath, listFiles[name]);
		if (stat(path)?.isFile())
			snapshot.lists[name] = { id: name, path, text: readFileSync(path, 'utf8') };
		else errors.push({ path, message: 'file not found' });
	}

	for (const kind of kinds) {
		for (const e of entries(join(contentPath, kind))) {
			const path = join(contentPath, kind, e.name);
			const id = basename(e.name, '.yaml');
			if (!e.isFile()) errors.push({ path, message: 'not a file: only .yaml files go here' });
			else if (extname(e.name) !== '.yaml') {
				errors.push({ path, message: 'the extension must be .yaml' });
			} else if (!isId(id)) {
				errors.push({ path, message: `'${id}' is not a valid id: ${idRule}` });
			} else snapshot[kind].push({ id, path, text: readFileSync(path, 'utf8') });
		}
	}

	readPhotos(snapshot.photos, errors);
	readPhotos(snapshot.inbox, errors);
	return { snapshot, errors };
}
