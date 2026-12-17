import { readFileSync, statSync } from 'node:fs';
import sharp from 'sharp';

// Renders scripts/app-icon.svg to the three PNG icons of the manifest: `node scripts/render-app-icons.ts`.
const svg = readFileSync(new URL('app-icon.svg', import.meta.url));
const target = new URL('../static/icons/', import.meta.url);

for (const [name, size] of [
	['icon-192.png', 192],
	['icon-512.png', 512],
	['icon-maskable-512.png', 512]
] as const) {
	const file = new URL(name, target);
	// The SVG is rasterised at `size`, not downscaled, so the edges stay crisp.
	await sharp(svg, { density: (72 * size) / 512 })
		.png({ palette: true, colours: 32, effort: 10 })
		.toFile(file.pathname);
	console.log(`${name}: ${(statSync(file).size / 1024).toFixed(1)} KB`);
}
