<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import { navigating } from '$app/state';
	import boxImage from '../lib/assets/home/box.png?no-inline';
	import lidImage from '../lib/assets/home/box-lid.png?no-inline';
	import lidOpenImage from '../lib/assets/home/box-lid-open.png?no-inline';
	import {
		boxClick,
		isBackPending,
		lidAngles,
		lidClip,
		lidMotion,
		lidMs,
		zoomMs,
		zoomTarget
	} from '../lib/home-box.ts';
	import { addLabel, openBoxLabel } from '../lib/labels.ts';
	import { siteName } from '../lib/site.ts';
	import { addPath, cardIndexPath } from '../lib/urls.ts';

	let { data } = $props();

	let box: HTMLAnchorElement;
	let lid: HTMLImageElement;
	let openLid: HTMLImageElement;
	let topView: HTMLDivElement;
	let opening = false;

	/** The box closed and at rest, as on a fresh load. */
	const reset = () => {
		opening = false;
		for (const animation of document.getAnimations()) animation.cancel();
		// Optional: the unit test calls this with no element bound.
		box?.removeAttribute('style');
		document.documentElement.style.overflow = '';
	};

	// Leaving cancels the opening before its goto; that goto itself must not flash the closed box.
	beforeNavigate(({ type }) => {
		if (type !== 'goto') reset();
	});

	$effect(() => () => {
		document.documentElement.style.overflow = '';
	});

	const open = async () => {
		opening = true;
		if (navigating.to) {
			// Nothing cancels a navigation, but a newer one aborts it; and until it ends SvelteKit runs no
			// beforeNavigate, so leaving could not cancel the opening. `/` loads no data: this is immediate.
			// eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative
			await goto('/', { replace: true, reset: false });
			// It also resolves when superseded in turn: then the person has left again.
			if (navigating.to || location.pathname !== '/') {
				opening = false;
				return;
			}
		}
		document.documentElement.style.overflow = 'hidden';
		// The lid turns on its back hinge: its outside and its inside follow the same angles.
		const size = box.getBoundingClientRect();
		const frames = lidAngles.map((angle) => lidMotion(angle, size));
		const turn = (image: HTMLImageElement, side: 'closed' | 'open') =>
			image.animate(
				frames.map((frame, i) => ({
					transform: frame[side].transform,
					visibility: frame[side].shown ? 'visible' : 'hidden',
					clipPath: lidClip[side],
					// Across the edge-on view there is nothing to interpolate: hold, then switch.
					easing: frames[i + 1]?.[side].shown === frame[side].shown ? 'linear' : 'steps(1)'
				})),
				{ duration: lidMs, easing: 'ease-in-out', fill: 'forwards' }
			).finished;
		await Promise.all([turn(lid, 'closed'), turn(openLid, 'open')]);

		// Lift the box into a fixed layer where it stands, then zoom on its opening until it fills the viewport.
		const rect = box.getBoundingClientRect();
		const { x, y, scale } = zoomTarget(rect, { width: innerWidth, height: innerHeight });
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
		const decision = boxClick(event, {
			reducedMotion,
			opening,
			backPending: isBackPending(navigating.type, location.pathname)
		});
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
	<div class="stack">
		<img
			class="open-lid"
			src={lidOpenImage}
			alt=""
			width="1200"
			height="900"
			draggable="false"
			bind:this={openLid}
		/>
		<img src={boxImage} alt="" width="1200" height="900" draggable="false" />
		<img
			class="lid"
			src={lidImage}
			alt=""
			width="1200"
			height="900"
			draggable="false"
			bind:this={lid}
		/>
	</div>
</a>
<div class="top-view" aria-hidden="true" bind:this={topView}></div>
{#if data.canAdd}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- no base path; resolve() would make the link relative -->
	<a class="add" href={addPath}><span aria-hidden="true">+</span> {addLabel}</a>
{/if}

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
	.stack {
		position: relative;
		aspect-ratio: 4 / 3;
	}
	.stack img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%; /* the height="900" attribute would otherwise win over the aspect ratio */
	}
	/* The lids turn by the transforms of src/lib/home-box.ts, computed from the top left corner. */
	.lid,
	.open-lid {
		transform-origin: 0 0;
	}
	.open-lid {
		visibility: hidden;
	}
	.box:hover .stack {
		filter: brightness(0.9);
	}

	/* The look of the back button, mirrored; no z-index, so the zoom layers paint over it. */
	.add {
		position: fixed;
		left: 1rem;
		bottom: 1rem;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 3.5rem;
		padding-inline: 1rem;
		border: 1px solid var(--color-ink);
		border-radius: 0.5rem;
		background: var(--color-paper);
		color: var(--color-ink);
		text-decoration: none;
		box-shadow: 0 2px 8px color-mix(in srgb, var(--color-ink) 15%, transparent);
	}
	.add:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}

	/* The open box seen from above: the same plain wood frame and cream inside as the card index box; shown only by the zoom. */
	.top-view {
		position: fixed;
		inset: 0;
		z-index: 2;
		opacity: 0;
		pointer-events: none;
		border: 0.5rem solid var(--box-wood);
		background: var(--box-cream);
	}
</style>
