import { fail } from '@sveltejs/kit';
import { uploadFailedError } from '../../labels.ts';
import { readBody } from '../read-body.ts';

/** The most bytes of the body of a save: 20 photos of 400 000 bytes, and the texts. */
const maxBodyBytes = 10_000_000;

/** The form of a save, or the answer that refuses a body over the limit, cut or not a form. */
export async function readSaveForm(request: Request) {
	const refuse = (status: 400 | 413) =>
		({ ok: false, failure: fail(status, { errors: [{ message: uploadFailedError }] }) }) as const;
	const body = await readBody(request, maxBodyBytes);
	if (typeof body === 'number') return refuse(body);
	try {
		const type = request.headers.get('Content-Type') ?? '';
		const form = await new Response(body, { headers: { 'Content-Type': type } }).formData();
		return { ok: true, form } as const;
	} catch {
		return refuse(400);
	}
}
