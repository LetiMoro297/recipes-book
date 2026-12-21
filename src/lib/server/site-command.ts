/** macOS application names of the browsers `npm run site` knows. */
const browsers: Record<string, string> = {
	chrome: 'Google Chrome',
	firefox: 'Firefox',
	safari: 'Safari',
	edge: 'Microsoft Edge',
	brave: 'Brave Browser'
};

/** The app to open the site with, or a warning meaning "use the system default browser". */
export function resolveBrowser(arg = 'chrome'): { app: string } | { warning: string } {
	const app = browsers[arg.toLowerCase()];
	return app
		? { app }
		: {
				warning: `Unknown browser '${arg}' (known: ${Object.keys(browsers).join(', ')}): using the default browser.`
			};
}

/** The address of the site: `localhost` unless `HOST` is set to a specific address. */
export function siteUrl(env: { HOST?: string; PORT?: string }) {
	const host = !env.HOST || env.HOST === '0.0.0.0' || env.HOST === '::' ? 'localhost' : env.HOST;
	return `http://${host}:${env.PORT || 3000}`;
}

/** The origin the server accepts form posts from, as `npm start` sets it: `ORIGIN` if given, else `localhost`. */
export const siteOrigin = (env: { ORIGIN?: string; PORT?: string }) =>
	env.ORIGIN || `http://localhost:${env.PORT || 3000}`;
