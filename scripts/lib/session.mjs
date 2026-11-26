// A tiny browser for the test scripts: cookies, form posts and redirects.
export class Session {
	constructor(base, accounts) {
		this.base = base;
		this.accounts = accounts;
	}
	jar = new Map();
	cookie() {
		return [...this.jar].map(([k, v]) => `${k}=${v}`).join('; ');
	}
	keep(res) {
		for (const c of res.headers.getSetCookie()) {
			const [pair] = c.split(';'),
				i = pair.indexOf('='),
				name = pair.slice(0, i),
				value = pair.slice(i + 1);
			if (/max-age=0/i.test(c) || value === '') this.jar.delete(name);
			else this.jar.set(name, value);
		}
	}
	async go(path, form) {
		let res = await fetch(this.base + path, {
			method: form ? 'POST' : 'GET',
			redirect: 'manual',
			headers: {
				accept: 'text/html',
				origin: this.base,
				cookie: this.cookie(),
				...(form ? { 'content-type': 'application/x-www-form-urlencoded' } : {})
			},
			body: form ? new URLSearchParams(form) : undefined
		});
		this.keep(res);
		const hops = [];
		while (res.status >= 300 && res.status < 400) {
			const to = new URL(res.headers.get('location'), this.base);
			hops.push(to.pathname);
			res = await fetch(to, {
				redirect: 'manual',
				headers: { accept: 'text/html', cookie: this.cookie() }
			});
			this.keep(res);
		}
		const html = await res.text();
		return {
			status: res.status,
			html,
			path: hops.at(-1) ?? path,
			h1: text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]),
			msg: text(html.match(/role="(?:alert|status)"[^>]*>([\s\S]*?)<\/p>/)?.[1])
		};
	}
	async login(who) {
		await this.go('/login', {
			email: this.accounts[who].email,
			password: this.accounts[who].password
		});
		return this;
	}
}
export const text = (s) =>
	(s ?? '')
		.replace(/<[^>]+>/g, '')
		.replace(/&amp;/g, '&')
		.replace(/&#39;|&apos;/g, "'")
		.replace(/&quot;/g, '"')
		.replace(/\s+/g, ' ')
		.trim();
export const appears = (r) => `The ${r.h1} page appears`;
export const rows = (html) =>
	(html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1].match(/<tr/g) ?? []).length;
export const cellTexts = (html) =>
	[...(html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '').matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(
		(m) => text(m[1])
	);
