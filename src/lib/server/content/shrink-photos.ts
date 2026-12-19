import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join, parse } from 'node:path';
import sharp, { type Metadata } from 'sharp';
import type { ContentError } from './errors.ts';

/** The form every photo takes in the import (ADR 0004). */
export const maxSide = 1200;
export const quality = 80;
export const maxBytes = 400_000;

export const overLimit = (size: number) => size > maxBytes;

export type ShrunkPhoto = { path: string; target: string; bytes: Buffer };

/** Already in its final form: a WebP named `.webp`, with no metadata, at most 1200 px a side and 400 000 bytes. */
const isFinal = (name: string, m: Metadata, size: number) =>
	extname(name) === '.webp' &&
	m.format === 'webp' &&
	Math.max(m.width ?? 0, m.height ?? 0) <= maxSide &&
	!(m.exif || m.xmp || m.iptc || m.icc || m.orientation) &&
	!overLimit(size);

/** The new bytes of a photo, none when it is already in its final form, or the error it has. */
export async function shrinkPhoto(
	name: string,
	input: Buffer
): Promise<{ bytes?: Buffer; error?: string }> {
	try {
		// sharp throws on an empty buffer when it is created, hence the try around both steps.
		if (isFinal(name, await sharp(input).metadata(), input.length)) return {};
		const bytes = await sharp(input)
			.rotate()
			.resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true })
			.webp({ quality })
			.toBuffer();
		if (overLimit(bytes.length)) {
			return { error: `too heavy: ${bytes.length} bytes after shrinking, the limit is ${maxBytes} bytes` };
		}
		return { bytes };
	} catch {
		return { error: 'not a readable image' };
	}
}

/** Shrinks the photo files without writing anything: the photos to write, and the errors. */
export async function shrinkPhotos(paths: string[]) {
	const errors: ContentError[] = [];
	const photos: ShrunkPhoto[] = [];
	for (const path of paths) {
		let result: Awaited<ReturnType<typeof shrinkPhoto>>;
		try {
			result = await shrinkPhoto(basename(path), await readFile(path));
		} catch {
			result = { error: 'cannot be read' };
		}
		if (result.error) errors.push({ path, message: result.error });
		else if (result.bytes) {
			const target = join(dirname(path), `${parse(path).name}.webp`);
			photos.push({ path, target, bytes: result.bytes });
		}
	}
	return { errors, photos };
}

/**
 * Writes the shrunk photos: each new file first, under a hidden temporary name; then the originals are deleted;
 * then the new files take their names. Deleting before renaming keeps a name that differs only in case
 * (`c.WEBP` and `c.webp` on macOS) from deleting the new file.
 */
export async function writePhotos(photos: ShrunkPhoto[]) {
	const temps = photos.map((p) => join(dirname(p.target), `.${basename(p.target)}.tmp`));
	await Promise.all(photos.map((p, i) => writeFile(temps[i], p.bytes)));
	await Promise.all(photos.map((p) => rm(p.path)));
	await Promise.all(photos.map((p, i) => rename(temps[i], p.target)));
}
