import { itemPhotoLabel, newIngredientPhotoLabel, photosTooHeavyError } from '../labels.ts';
import type { FlowKind } from './flow.ts';

/** The formats of an uploaded photo, as the file controls accept them. */
export const photoTypes = 'image/jpeg,image/png,image/webp';
/** The most bytes of the photos of one save, in total: below the server's body limit (`BODY_SIZE_LIMIT`). */
export const maxPhotosBytes = 100_000_000;

/** A photo the summary can send: `entry` is its name in the form data; `id` is of a new ingredient, none for the item added. */
export type PhotoSlot = { entry: string; label: string; id?: string };

/** The photos of an addition: the item's own, then one for each of a recipe's new ingredients. */
export const photoSlots = (
	kind: FlowKind,
	pending: { id: string; name: string }[]
): PhotoSlot[] => [
	{ entry: 'photo', label: itemPhotoLabel(kind) },
	...pending.map(({ id, name }) => ({
		entry: `photo:${id}`,
		label: newIngredientPhotoLabel(name),
		id
	}))
];

/** The Italian error of photos too heavy to send together, or `undefined`. */
export const photosSizeError = (photos: { size: number }[]) =>
	photos.reduce((total, p) => total + p.size, 0) > maxPhotosBytes ? photosTooHeavyError : undefined;
