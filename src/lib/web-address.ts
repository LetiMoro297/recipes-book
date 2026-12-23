/**
 * Whether a text, once trimmed, is an absolute `http` or `https` address with a host and no spaces. Nothing else may
 * become an `href`: Svelte does not sanitise it.
 */
export function isWebAddress(text: string) {
	const address = text.trim();
	return /^https?:\/\/[^/?#]/i.test(address) && !/\s/.test(address) && URL.canParse(address);
}
