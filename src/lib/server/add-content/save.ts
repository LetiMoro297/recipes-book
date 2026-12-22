/**
 * The only write seam of the content: `save` creates the files of a checked addition and the shrunk photos given
 * with it, runs the import and undoes its own files on failure. Apart from the import's photo shrinking, no other
 * module writes under the content or photos folder (docs/content.md). It never touches the photos inbox and
 * performs no git operation.
 */
import { existsSync, mkdirSync, rmSync, rmdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { ContentError } from '../content/errors.ts';
import { importContent } from '../content/import.ts';
import type { ImportResult } from '../content/import.ts';
import { isId } from '../content/validate.ts';
import type { Db } from '../db/index.ts';
import type { CheckResult, NewFile, Target } from './check.ts';

export type Paths = { contentPath: string; photosPath: string; photosInboxPath: string };
/** A photo of an item of the addition, already in the import's final form (`shrinkToFit`). */
export type NewPhoto = Target & { bytes: Buffer };
export type Saved = { kind: NewFile['kind']; id: string; path: string; photoFolder: string };
export type SaveResult =
	| { ok: true; saved: Saved[]; imported: { recipes: number; ingredients: number } }
	| {
			ok: false;
			step: 'check' | 'exists' | 'write' | 'import';
			message: string;
			errors?: ContentError[];
	  };

/** The folder of the photos of a kind in the photos inbox: `recipes` or `ingredients`. */
export const photoFolderOf = (photosInboxPath: string, kind: NewFile['kind']) =>
	join(photosInboxPath, `${kind}s`);

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const errorCode = (e: unknown) => (e instanceof Error && 'code' in e ? e.code : undefined);

/** A file of an `ok` check, as `save` may write it: a valid id and the path of its kind's folder. */
const isNewFile = (f: unknown, contentPath: string): f is NewFile =>
	isRecord(f) &&
	(f.kind === 'recipe' || f.kind === 'ingredient') &&
	typeof f.id === 'string' &&
	isId(f.id) &&
	typeof f.text === 'string' &&
	f.path === join(contentPath, `${f.kind}s`, `${f.id}.yaml`);

/** The files to write, or the Italian reason to refuse. `check` may come from a form action, so nothing is trusted. */
function filesToWrite(check: unknown, contentPath: string): NewFile[] | string {
	if (
		!isRecord(check) ||
		check.ok !== true ||
		!Array.isArray(check.pending) ||
		!Array.isArray(check.files)
	) {
		return "Il controllo dell'aggiunta non è valido: non è stato salvato nulla.";
	}
	const pending: unknown[] = check.pending;
	if (pending.length) {
		const ids = pending.map((p) => (isRecord(p) ? p.id : undefined)).join(', ');
		return `Gli ingredienti ${ids} devono essere completati prima di salvare: non è stato salvato nulla.`;
	}
	const files: unknown[] = check.files;
	if (!files.length) return "Non ci sono file da salvare nell'aggiunta.";
	if (!files.every((f): f is NewFile => isNewFile(f, contentPath))) {
		return "Un file dell'aggiunta non è nella cartella del suo tipo: non è stato salvato nulla.";
	}
	return files;
}

/** Whether each photo is of a file of the addition, at most one per item. */
const photosMatch = (photos: NewPhoto[], files: NewFile[]) =>
	photos.every(
		(p, i) =>
			files.some((f) => f.kind === p.kind && f.id === p.id) &&
			photos.findIndex((q) => q.kind === p.kind && q.id === p.id) === i
	);

/** Removes the files and folders this call created, newest first; returns the paths that stay. */
function undo(files: string[], folders: string[]) {
	const left: string[] = [];
	for (const path of files.toReversed()) {
		try {
			rmSync(path, { force: true });
		} catch {
			left.push(path);
		}
	}
	for (const folder of folders.toReversed()) {
		try {
			rmdirSync(folder);
		} catch {
			left.push(folder);
		}
	}
	return left;
}

/**
 * Saves a checked addition: writes its files (new ingredients first), then its photos, runs the import, undoes
 * everything on failure.
 */
export async function save(
	check: CheckResult,
	db: Db,
	paths: Paths,
	photos: NewPhoto[] = []
): Promise<SaveResult> {
	const files = filesToWrite(check, paths.contentPath);
	if (typeof files === 'string') return { ok: false, step: 'check', message: files };
	if (!photosMatch(photos, files)) {
		const message = "Una foto non è di un elemento dell'aggiunta: non è stato salvato nulla.";
		return { ok: false, step: 'check', message };
	}

	const created: string[] = [];
	const folders: string[] = [];
	const failed = (
		step: 'exists' | 'write' | 'import',
		message: string,
		errors?: ContentError[]
	) => {
		const left = undo(created, folders);
		const note = left.length ? ` Non è stato possibile rimuovere: ${left.join(', ')}.` : '';
		return { ok: false as const, step, message: message + note, ...(errors && { errors }) };
	};

	const writes = [
		...files.map(({ id, path, text }) => ({
			path,
			data: text,
			exists: `L'id "${id}" esiste già: è stato creato dopo il controllo.`
		})),
		...photos.map(({ kind, id, bytes }) => ({
			path: join(paths.photosPath, `${kind}s`, `${id}.webp`),
			data: bytes,
			exists: `Esiste già una foto con l'id "${id}": non è stato salvato nulla.`
		}))
	];
	for (const { path, data, exists } of writes) {
		const missing: string[] = [];
		for (let f = dirname(path); !existsSync(f); f = dirname(f)) missing.unshift(f);
		for (const folder of missing) {
			try {
				mkdirSync(folder);
			} catch {
				return failed('write', `Non è stato possibile creare ${folder}.`);
			}
			folders.push(folder);
		}
		try {
			writeFileSync(path, data, { flag: 'wx' });
		} catch (e) {
			if (errorCode(e) === 'EEXIST') return failed('exists', exists);
			// A write that stopped halfway (e.g. disk full) leaves a file of this call.
			if (existsSync(path)) created.push(path);
			return failed('write', `Non è stato possibile scrivere ${path}.`);
		}
		created.push(path);
	}

	let result: ImportResult;
	try {
		result = await importContent(db, paths);
	} catch (e) {
		const message = e instanceof Error ? e.message : String(e);
		result = { ok: false, errors: [{ path: 'database', message: `import failed: ${message}` }] };
	}
	if (!result.ok) {
		return failed(
			'import',
			'Il contenuto non supera i controlli dell’importazione: non è stato salvato nulla.',
			result.errors
		);
	}
	return {
		ok: true,
		saved: files.map((f) => ({
			kind: f.kind,
			id: f.id,
			path: f.path,
			photoFolder: photoFolderOf(paths.photosInboxPath, f.kind)
		})),
		imported: { recipes: result.recipes, ingredients: result.ingredients }
	};
}
