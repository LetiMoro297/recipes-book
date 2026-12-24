import { itemPhotoLabel, newIngredientPhotoLabel, tooManyPhotosError } from '../labels.ts';
import type { FlowKind } from './flow.ts';

/** The formats of an uploaded photo, as the file controls accept them. */
export const photoTypes = 'image/jpeg,image/png,image/webp';
/** The most bytes of a photo once prepared. */
export const maxPhotoBytes = 400_000;
const maxPhotos = 20;

/** A photo the summary can send: `entry` is its name in the form data; `id` is of a new ingredient, none for the item added. */
export type PhotoSlot = { entry: string; label: string; id?: string };

/** A chosen photo not ready to be sent; none once it is prepared. */
export type PhotoStatus = 'preparing' | 'unreadable';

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

/** The Italian error of too many photos in one save, or `undefined`. */
export const photosCountError = (count: number) =>
	count > maxPhotos ? tooManyPhotosError : undefined;
