type Gallery = { gallery: HTMLElement; track: HTMLElement };

const KEYS: Record<string, (i: number) => number> = {
	ArrowRight: (i) => i + 1,
	ArrowLeft: (i) => i - 1,
	Home: () => 0,
	End: () => 99
};

const cards = (gallery: HTMLElement) => [...gallery.querySelectorAll('.s-gallery__card')];

/** How far the page has scrolled past the track, from 0 to 1. */
function progress({ gallery, track }: Gallery) {
	const passed =
		(gallery.getBoundingClientRect().bottom - track.getBoundingClientRect().top) /
		track.offsetHeight;
	return Math.min(1, Math.max(0, passed));
}

const currentCard = (g: Gallery) => Math.round(progress(g) * (cards(g.gallery).length - 1));

function sync(g: Gallery) {
	const viewport = g.gallery.querySelector<HTMLElement>('.s-gallery__viewport');
	if (viewport) viewport.scrollLeft = progress(g) * (viewport.scrollWidth - viewport.clientWidth);
}

// Scroll the page to card i, so the arrows, the keys and a click on a side card agree with the page scroll.
function goTo({ gallery, track }: Gallery, i: number) {
	const n = cards(gallery).length,
		target = Math.min(n - 1, Math.max(0, i)) / Math.max(1, n - 1);
	const stuckBottom = parseFloat(getComputedStyle(gallery).top) + gallery.offsetHeight;
	window.scrollBy({
		top: track.getBoundingClientRect().top - (stuckBottom - target * track.offsetHeight),
		behavior: 'smooth'
	});
}

function listeners(g: Gallery) {
	return {
		// The wheel scrolls the page (and so the gallery), not the gallery alone.
		wheel: (e: WheelEvent) => {
			if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) e.stopPropagation();
		},
		click: (e: MouseEvent) => {
			const target = e.target as HTMLElement,
				arrow = target.closest('[data-g]')?.getAttribute('data-g'),
				card = target.closest('.s-gallery__card');
			if (arrow === 'next' || arrow === 'prev') {
				e.stopPropagation();
				goTo(g, currentCard(g) + (arrow === 'next' ? 1 : -1));
			} else if (card && !card.classList.contains('is-center')) {
				e.stopPropagation();
				goTo(g, cards(g.gallery).indexOf(card));
			}
		},
		keydown: (e: KeyboardEvent) => {
			if (!KEYS[e.key]) return;
			e.preventDefault();
			e.stopPropagation();
			goTo(g, KEYS[e.key](currentCard(g)));
		}
	};
}

/**
 * The gallery stays in view while the page scrolls past its track; the scroll position picks the card,
 * in both directions. Returns the cleanup.
 */
export function followPageScroll(gallery: HTMLElement, track: HTMLElement) {
	const g = { gallery, track },
		on = Object.entries(listeners(g)) as [string, EventListener][],
		update = () => sync(g);
	for (const [type, fn] of on) gallery.addEventListener(type, fn, { capture: true });
	addEventListener('scroll', update, { passive: true });
	addEventListener('resize', update);
	requestAnimationFrame(update);
	return () => {
		for (const [type, fn] of on) gallery.removeEventListener(type, fn, { capture: true });
		removeEventListener('scroll', update);
		removeEventListener('resize', update);
	};
}
