export const SECTIONS = [
	['#catalogue', 'Catalogue'],
	['#problem', 'Shadow AI'],
	['#how', 'How it works'],
	['#features', 'Features'],
	['#inside', 'Screens'],
	['#roles', 'Roles']
] as const;

// Back to top and skip to content without a #main in the URL (the page scrolls as if it was reloaded).
export function toTop(e: MouseEvent) {
	e.preventDefault();
	window.scrollTo({ top: 0 });
}

export function toMain(e: MouseEvent) {
	e.preventDefault();
	document.getElementById('main')?.focus();
}
