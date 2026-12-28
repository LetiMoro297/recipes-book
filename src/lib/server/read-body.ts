/**
 * The body of `request` when it has at most `max` bytes, else the status that refuses it: 413 when over, 400 when it
 * cannot be read. A body over `max` is read to its end but not kept: an answer with the body unread can cut the
 * connection.
 */
export async function readBody(request: Request, max: number): Promise<Blob | 400 | 413> {
	let chunks: Uint8Array<ArrayBuffer>[] = [];
	let size = 0;
	try {
		for await (const chunk of request.body ?? []) {
			size += chunk.byteLength;
			if (size > max) chunks = [];
			else chunks.push(chunk);
		}
	} catch {
		return size > max ? 413 : 400;
	}
	return size > max ? 413 : new Blob(chunks);
}
