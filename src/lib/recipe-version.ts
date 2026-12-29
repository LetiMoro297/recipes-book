/**
 * A version is `series × perSeries + edit number`: the series tells a recipe from an earlier one at the same address.
 * Recipes stored before the series and imported ones are of series 0.
 */
const perSeries = 1_000_000;

/** The version of a new recipe, in a random series from 1 to 1,000,000,000. */
export const newVersion = () => (1 + Math.floor(Math.random() * 1_000_000_000)) * perSeries + 1;

const series = (version: number) => Math.floor((version - 1) / perSeries);

/** Whether two versions are of one recipe; `false` without a stored one. */
export const sameSeries = (stored: number | undefined, version: number) =>
	stored !== undefined && series(stored) === series(version);
