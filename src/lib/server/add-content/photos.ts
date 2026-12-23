import type { PhotoSlot } from '../../add-content/photos.ts';
import { maxPhotoBytes, photosCountError } from '../../add-content/photos.ts';
import type { PageError } from '../../add-content/page-error.ts';
import { invalidPhotoError } from '../../labels.ts';
import { isJpeg } from '../photos.ts';

/**
 * The photos of an untrusted form for the controls of an addition, by entry name: a missing or empty one is left out,
 * and any other entry of the form is ignored. An error for each one that the browser cannot have prepared.
 */
export async function readPhotos(form: FormData, slots: PhotoSlot[]) {
	const photos = new Map<string, Uint8Array>();
	const errors: PageError[] = [];
	const sent = slots.flatMap(({ entry, label }) => {
		const value = form.get(entry);
		const file = typeof value === 'string' ? new Blob([value]) : value;
		return file?.size ? [{ entry, label, file }] : [];
	});
	const tooMany = photosCountError(sent.length);
	if (tooMany) return { photos, errors: [{ message: tooMany }] };
	for (const { entry, label, file } of sent) {
		const bytes = file.size <= maxPhotoBytes ? new Uint8Array(await file.arrayBuffer()) : undefined;
		if (bytes && isJpeg(bytes)) photos.set(entry, bytes);
		else errors.push({ message: invalidPhotoError(label) });
	}
	return { photos, errors };
}
