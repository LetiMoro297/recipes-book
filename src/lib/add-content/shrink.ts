import { maxPhotoBytes } from './photos.ts';

/** The most pixels of the longest side of a photo. */
const maxSide = 1200;
const qualities = [0.8, 0.6, 0.4];

type Size = { width: number; height: number };
/** A decoded photo, upright; `close` frees its memory. */
export type Decoded = Size & { close: () => void };
export type Decode<T extends Decoded> = (file: Blob) => Promise<T>;
/** The photo drawn at a size, as a JPEG. */
export type Encode<T extends Decoded> = (photo: T, size: Size, quality: number) => Promise<Blob>;

/** The size of a photo with its longest side of at most `side`: same proportions, never enlarged. */
export function targetSize({ width, height }: Size, side = maxSide): Size {
	const scale = Math.min(1, side / Math.max(width, height));
	const scaled = (n: number) => Math.max(1, Math.round(n * scale));
	return { width: scaled(width), height: scaled(height) };
}

/**
 * The JPEG of a chosen photo, light enough to be sent: when too heavy, first its quality is lowered, then its sides
 * by a quarter at a time. Always encoded again, which leaves out the metadata. Rejects when the file is not readable.
 */
export async function shrink<T extends Decoded>(
	file: File,
	decode: Decode<T>,
	encode: Encode<T>
): Promise<File> {
	const photo = await decode(file);
	try {
		const longest = Math.min(maxSide, Math.max(photo.width, photo.height));
		for (let side = longest; side >= 1; side *= 0.75)
			for (const quality of qualities) {
				const blob = await encode(photo, targetSize(photo, side), quality);
				// The original name is kept to show it.
				if (blob.size <= maxPhotoBytes) return new File([blob], file.name, { type: 'image/jpeg' });
			}
		throw new Error('the photo cannot be encoded');
	} finally {
		photo.close();
	}
}

/** Draws on a white canvas. Every browser encodes JPEG; Safari does not encode WebP. */
async function encodeOnCanvas(photo: ImageBitmap, { width, height }: Size, quality: number) {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext('2d');
	if (!context) throw new Error('no canvas');
	context.fillStyle = 'white';
	context.fillRect(0, 0, width, height);
	context.imageSmoothingQuality = 'high';
	context.drawImage(photo, 0, 0, width, height);
	const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality));
	if (blob?.type !== 'image/jpeg') throw new Error('not encoded as JPEG');
	return blob;
}

/** Prepares a chosen photo in the browser. `createImageBitmap` applies the orientation of the photo. */
export const preparePhoto = (file: File) =>
	shrink(file, (f) => createImageBitmap(f), encodeOnCanvas);
