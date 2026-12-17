import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

// Compresses the home box drawings: `node scripts/compress-home-box.ts <source-dir> [--lossless]`.
// Reads them from <source-dir> (the uncompressed originals) and writes into src/lib/assets/home/.
const [sourceDir, ...flags] = process.argv.slice(2).filter((arg) => arg !== '--lossless');
const lossless = process.argv.includes('--lossless');
if (!sourceDir || flags.length) {
	console.error('Usage: node scripts/compress-home-box.ts <source-dir> [--lossless]');
	process.exit(1);
}

const target = new URL('../src/lib/assets/home/', import.meta.url).pathname;
const kb = (bytes: number) => `${(bytes / 1024).toFixed(0)} KB`;

for (const name of ['box.png', 'box-lid.png', 'box-lid-open.png']) {
	const source = join(sourceDir, name);
	const options = lossless
		? { compressionLevel: 9, effort: 10 }
		: { palette: true, colours: 256, dither: 1, effort: 10 };
	await sharp(readFileSync(source)).png(options).toFile(join(target, name));
	console.log(`${name}: ${kb(statSync(source).size)} -> ${kb(statSync(join(target, name)).size)}`);
}
