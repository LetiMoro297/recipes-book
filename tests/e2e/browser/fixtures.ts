import { expect, test as base } from '@playwright/test';
import type { Page, TestInfo } from '@playwright/test';
import { signIn } from '../support.ts';

export { expect };

const google =
	/(^|\.)(google|googleapis|googleusercontent|googletagmanager|google-analytics|gstatic|goog)(\.[a-z]{2,3})?\.[a-z]{2,}$|(^|\.)goog$/;

export const test = base.extend<{
	/** Signs the browser in with a session of its own: "Esci" ends it without touching other tests. */
	signedIn: (options?: Parameters<typeof signIn>[1]) => Promise<void>;
	noGoogle: void;
	noCspViolation: void;
}>({
	signedIn: async ({ context, baseURL }, use) => {
		await use(async (options) => {
			const [name, value] = (await signIn('data/e2e-d1', options)).split('=');
			await context.addCookies([{ name, value, url: baseURL! }]);
		});
	},
	// Fails any test whose pages ask a Google host for something, and lets nothing leave for it.
	noGoogle: [
		async ({ context }, use) => {
			const requests: string[] = [];
			// The event also sees redirects, which routes do not.
			context.on('request', (request) => {
				if (google.test(new URL(request.url()).hostname)) requests.push(request.url());
			});
			await context.route(
				(url) => google.test(url.hostname),
				(route) => route.abort()
			);
			await use();
			expect(requests, 'requests to Google').toEqual([]);
		},
		{ auto: true }
	],
	// Fails any test in which the browser blocks something because of the content security policy.
	noCspViolation: [
		async ({ context }, use) => {
			const violations: string[] = [];
			await context.exposeFunction('cspViolation', (violation: string) =>
				violations.push(violation)
			);
			await context.addInitScript(() => {
				const report = (window as unknown as { cspViolation: (violation: string) => void })
					.cspViolation;
				document.addEventListener('securitypolicyviolation', (event) =>
					report(`${event.violatedDirective} ${event.blockedURI} on ${location.pathname}`)
				);
			});
			await use();
			expect(violations, 'content security policy violations').toEqual([]);
		},
		{ auto: true }
	]
});

/** Waits for SvelteKit to have taken over the page: it renders its announcer only once mounted. */
export const hydrated = (page: Page) => expect(page.locator('#svelte-announcer')).toBeAttached();

export async function open(page: Page, path: string) {
	await page.goto(path);
	await hydrated(page);
}

/** A name no other project uses: the four projects share one database. */
export const unique = (name: string, { project }: TestInfo) =>
	`${name} ${project.name.replace('-', ' ')}`;
