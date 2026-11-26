import { createServerClient } from '@supabase/ssr';
import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { eq } from 'drizzle-orm';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$app/env/public';
import { db, organization, user } from '#lib/server/db/index.ts';
import { MANAGE_COOKIE, homeOf } from '#lib/server/auth.ts';
import type { Role } from '#lib/rules.ts';

// Pages open before sign-in ('/' is the landing page, open to everyone). /reset-password and /join/ also serve signed-in users.
const PUBLIC = ['/login', '/signup', '/forgot-password', '/reset-password', '/auth/', '/join/'];
// Sign-in pages send a signed-in user to their home page.
const SIGN_IN = ['/login', '/signup', '/forgot-password'];
// Pages for every signed-in user, wherever they are in the sign-up journey.
const ANYONE = ['/profile', '/reset-password', '/auth/', '/join/'];
// Each role area and the only role that may open it. /catalogue is open to every member.
const AREAS: [string, Role][] = [
	['/employee', 'Employee'],
	['/requests', 'Employee'],
	['/manager', 'Manager'],
	['/reviewer', 'Reviewer'],
	['/admin', 'Administrator']
];
const under = (path: string, p: string) =>
	path === p || path.startsWith(p.endsWith('/') ? p : p + '/');
type User = NonNullable<App.Locals['user']>;

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
		cookies: {
			getAll: () => event.cookies.getAll(),
			setAll: (list) =>
				list.forEach(({ name, value, options }) =>
					event.cookies.set(name, value, { ...options, path: '/' })
				)
		}
	});

	const me = await signedInUser(event.locals.supabase);
	event.locals.user = me && (await managedBy(me, Number(event.cookies.get(MANAGE_COOKIE))));

	const target = redirectTarget(event.url.pathname, event.locals.user);
	if (target) redirect(303, target);

	return resolve(event, {
		filterSerializedResponseHeaders: (name) =>
			name === 'content-range' || name === 'x-supabase-api-version'
	});
};

// getUser() asks Supabase Auth to verify the session; the cookie alone is not trusted.
// A deactivated user, or a member of a deactivated organization, counts as signed out.
async function signedInUser(supabase: App.Locals['supabase']): Promise<User | null> {
	const { data } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
	if (!data.user) return null;
	const [r] = await db
		.select()
		.from(user)
		.leftJoin(organization, eq(user.org_id, organization.org_id))
		.where(eq(user.usr_id, data.user.id));
	const u = r?.user_t,
		org = r?.organization_t;
	if (!u?.usr_active || (u.org_id && !org?.org_active)) return null;
	return {
		id: u.usr_id,
		firstName: u.usr_f_name,
		lastName: u.usr_l_name,
		email: u.usr_email,
		role: u.usr_role,
		depId: u.dep_id,
		orgId: u.org_id,
		orgName: org?.org_name ?? null
	};
}

// The Owner can manage one organization with the rights of its Administrator. The cookie counts only for the real Owner.
async function managedBy(me: User, orgId: number): Promise<User> {
	if (me.role !== 'Owner' || !Number.isInteger(orgId) || orgId <= 0) return me;
	const [o] = await db.select().from(organization).where(eq(organization.org_id, orgId));
	if (!o) return me;
	return { ...me, role: 'Administrator', orgId: o.org_id, orgName: o.org_name, asOwner: true };
}

/** The page that a visitor of this path must go to instead, or '' if the path is open to them. */
function redirectTarget(path: string, me: User | null): string {
	if (!me) return path === '/' || PUBLIC.some((p) => under(path, p)) ? '' : '/login';
	const home = homeOf(me);
	if (SIGN_IN.some((p) => under(path, p))) return home;
	if (ANYONE.some((p) => under(path, p))) return '';
	if (me.role === 'Owner') return under(path, '/owner') ? '' : home;
	if (!me.orgId) return under(path, '/welcome') ? '' : home;
	const area = AREAS.find(([p]) => under(path, p));
	const closed =
		under(path, '/welcome') ||
		(under(path, '/owner') && !me.asOwner) ||
		(area && area[1] !== me.role);
	return closed ? home : '';
}
