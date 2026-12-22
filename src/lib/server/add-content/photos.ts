import type { FlowKind } from '../../add-content/flow.ts';
import type { PageError } from '../../add-content/page-error.ts';
import { photoSlots } from '../../add-content/photos.ts';
import { unreadablePhotoError } from '../../labels.ts';
import { shrinkToFit } from '../content/shrink-photos.ts';
import type { NewFile } from './check.ts';
import type { NewPhoto } from './save.ts';

/** Whether the bytes begin as a JPEG, PNG or WebP file: no other image decoder is given an upload. */
const isPhoto = (bytes: Buffer) => {
	const head = bytes.toString('latin1', 0, 12);
	return (
		head.startsWith('\xff\xd8\xff') ||
		head.startsWith('\x89PNG\r\n\x1a\n') ||
		(head.startsWith('RIFF') && head.endsWith('WEBP'))
	);
};

/**
 * The photos posted for the files of a checked addition, shrunk one at a time to bound the memory, or an error for
 * each that is not a readable picture. An entry for anything else, e.g. an existing ingredient, is ignored.
 */
export async function readPhotos(
	form: FormData,
	kind: FlowKind,
	files: NewFile[],
	pending: { id: string; name: string }[] = []
): Promise<{ ok: true; photos: NewPhoto[] } | { ok: false; errors: PageError[] }> {
	const photos: NewPhoto[] = [];
	const errors: PageError[] = [];
	for (const { entry, label, id } of photoSlots(kind, pending)) {
		const target = id ? { kind: 'ingredient' as const, id } : files.find((f) => f.kind === kind)!;
		const value = form.get(entry);
		// A browser sends an unselected file as an empty one without a name.
		if (!value || (value instanceof File && !value.name && !value.size)) continue;
		const input = value instanceof File && Buffer.from(await value.arrayBuffer());
		const bytes = input && isPhoto(input) ? await shrinkToFit(input) : undefined;
		if (bytes) photos.push({ kind: target.kind, id: target.id, bytes });
		else errors.push({ message: unreadablePhotoError(label) });
	}
	return errors.length ? { ok: false, errors } : { ok: true, photos };
}
