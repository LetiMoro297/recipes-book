<script lang="ts">
	import { goto } from '$app/navigation';
	import { boxClick, lidMs, zoomMs } from '../lib/home-box.ts';
	import { openBoxLabel } from '../lib/labels.ts';
	import { siteName } from '../lib/site.ts';
	import { cardIndexPath } from '../lib/urls.ts';

	let box: HTMLAnchorElement;
	let lid: SVGGElement;
	let topView: HTMLDivElement;
	let opening = false;

	/** The box closed and at rest, as on a fresh load. */
	const reset = () => {
		opening = false;
		for (const animation of document.getAnimations()) animation.cancel();
		box.removeAttribute('style');
		document.documentElement.style.overflow = '';
	};

	$effect(() => () => {
		document.documentElement.style.overflow = '';
	});

	const open = async () => {
		opening = true;
		document.documentElement.style.overflow = 'hidden';
		await lid.animate([{ transform: 'none' }, { transform: 'scaleY(-0.7)' }], {
			duration: lidMs,
			easing: 'ease-in-out',
			fill: 'forwards'
		}).finished;

		// Lift the box into a fixed layer where it stands, then zoom on its opening (the drawing's
		// 200×20 units around (120, 56) of its 240×180 viewBox) until the opening fills the viewport.
		const rect = box.getBoundingClientRect();
		const [x, y] = [rect.width / 2, (rect.height * 56) / 180];
		const scale = Math.max(
			innerWidth / ((rect.width * 200) / 240),
			innerHeight / ((rect.height * 20) / 180)
		);
		Object.assign(box.style, {
			position: 'fixed',
			left: `${rect.left}px`,
			top: `${rect.top}px`,
			width: `${rect.width}px`,
			margin: '0',
			transformOrigin: `${x}px ${y}px`
		});
		const move = `translate(${innerWidth / 2 - rect.left - x}px, ${innerHeight / 2 - rect.top - y}px)`;
		await Promise.all([
			box.animate([{ transform: 'none' }, { transform: `${move} scale(${scale})` }], {
				duration: zoomMs,
				easing: 'ease-in',
				fill: 'forwards'
			}).finished,
			topView.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], {
				duration: zoomMs,
				fill: 'forwards'
			}).finished
		]);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative
		await goto(cardIndexPath);
	};

	const onclick = (event: MouseEvent) => {
		const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const decision = boxClick(event, { reducedMotion, opening });
		if (decision === 'follow') return;
		event.preventDefault();
		// A reset cancels the animations, which rejects their `finished`: nothing more to do then.
		if (decision === 'animate') open().catch(() => {});
	};
</script>

<svelte:head>
	<title>{siteName}</title>
</svelte:head>

<svelte:window onpageshow={(event) => event.persisted && reset()} />

<h1 class="title">
	<span class="sr-only">{siteName}</span>
	<svg viewBox="0 0 440 200" aria-hidden="true">
		<rect class="fabric" x="6" y="6" width="428" height="188" rx="14" />
		<text class="thread rose" x="220" y="90" textLength="300" lengthAdjust="spacingAndGlyphs">
			Ricettario
		</text>
		<text class="thread sage" x="220" y="166" textLength="390" lengthAdjust="spacingAndGlyphs">
			collaborativo
		</text>
	</svg>
</h1>

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
<a class="box" href={cardIndexPath} aria-label={openBoxLabel} {onclick} bind:this={box}>
	<svg viewBox="0 0 240 180" aria-hidden="true">
		<rect class="metal" x="62" y="26" width="18" height="6" />
		<rect class="metal" x="160" y="26" width="18" height="6" />
		<polygon class="inside" points="40,46 200,46 220,66 20,66" />
		<rect class="card" x="44" y="44" width="152" height="8" />
		<rect class="tab butter" x="60" y="39" width="30" height="12" rx="2" />
		<rect class="tab sky" x="132" y="41" width="30" height="10" rx="2" />
		<rect class="tin" x="20" y="66" width="200" height="100" rx="3" />
		<rect class="band" x="20" y="140" width="200" height="10" />
		<rect class="label" x="88" y="88" width="64" height="38" rx="2" />
		<rect class="stitches" x="93" y="93" width="54" height="28" />
		<polygon class="metal" points="20,166 20,148 38,166" />
		<polygon class="metal" points="220,166 220,148 202,166" />
		<g class="lid" bind:this={lid}>
			<polygon class="lid-top" points="40,30 200,30 220,50 20,50" />
			<rect class="tin" x="18" y="50" width="204" height="16" rx="2" />
			<rect class="metal" x="110" y="58" width="20" height="14" rx="3" />
		</g>
	</svg>
</a>
<div class="top-view" aria-hidden="true" bind:this={topView}></div>

<style>
	.title {
		margin: 1.5rem 0;
	}
	.title svg {
		display: block;
		width: 100%;
		max-width: 28rem;
		margin-inline: auto;
	}
	.fabric {
		fill: color-mix(in srgb, var(--thread-butter) 25%, transparent);
		stroke: var(--thread-sky);
		stroke-width: 2.5;
		stroke-dasharray: 7 5;
		stroke-linecap: round;
	}
	/* Running stitch: a pastel fill with a dashed darker thread on top, which carries the contrast. */
	.thread {
		font-family: var(--font-serif);
		font-size: 68px;
		font-style: italic;
		font-weight: 700;
		text-anchor: middle;
		stroke: var(--thread-stitch);
		stroke-width: 1.6;
		stroke-dasharray: 5 3;
		stroke-linecap: round;
	}
	.rose {
		fill: var(--thread-rose);
	}
	.sage {
		fill: var(--thread-sage);
	}

	.box {
		display: block;
		width: min(24rem, 100%);
		margin-inline: auto;
		z-index: 1;
	}
	.box:focus-visible {
		outline: 3px solid var(--color-accent);
		outline-offset: 6px;
	}
	.box svg {
		display: block;
		width: 100%;
		overflow: visible;
		stroke: var(--color-ink);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	.box:hover .tin {
		fill: color-mix(in srgb, var(--color-accent) 88%, var(--color-ink));
	}
	.tin {
		fill: var(--color-accent);
	}
	.lid-top {
		fill: color-mix(in srgb, var(--color-accent) 75%, var(--color-paper));
	}
	.lid {
		transform-box: fill-box;
		transform-origin: 50% 0;
	}
	.metal,
	.band {
		fill: var(--color-line);
	}
	.inside {
		fill: color-mix(in srgb, var(--color-ink) 80%, var(--color-accent));
	}
	.card,
	.label {
		fill: var(--color-paper);
	}
	.butter {
		fill: var(--thread-butter);
	}
	.sky {
		fill: var(--thread-sky);
	}
	.stitches {
		fill: none;
		stroke: var(--thread-rose);
		stroke-dasharray: 3 2;
	}

	/* The open box seen from above, in the colours of the card index box; shown only by the zoom. */
	.top-view {
		position: fixed;
		inset: 0;
		z-index: 2;
		opacity: 0;
		pointer-events: none;
		border: 0.5rem solid var(--color-line);
		background:
			repeating-linear-gradient(transparent 0 6rem, var(--color-line) 6rem 6.25rem),
			color-mix(in srgb, var(--color-line) 35%, var(--color-paper));
	}
</style>
