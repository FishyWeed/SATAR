import { redirect } from '@sveltejs/kit';
import { HOME, type Role } from '#lib/rules.ts';

/** The cookie that holds the organization the Owner manages (set and cleared on the Organizations page). */
export const MANAGE_COOKIE = 'satar-manage';

/** A signed-in member of an organization. Pages of the four roles use this, so every query can filter by orgId. */
export type Member = {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	role: Role;
	depId: number;
	orgId: number;
	orgName: string;
};

/** The signed-in member, or a redirect to the right start page (the hook normally stops the others earlier). */
export function member(locals: App.Locals): Member {
	const u = locals.user;
	// The Owner who manages an organization has no department there; the Administrator pages do not use it.
	if (!u || !u.orgId || !u.role || u.role === 'Owner' || (!u.depId && !u.asOwner))
		redirect(303, '/');
	return { ...u, depId: u.depId ?? 0 } as Member;
}

export function homeOf(u: Pick<NonNullable<App.Locals['user']>, 'role' | 'orgId'>) {
	if (u.role === 'Owner') return '/owner';
	return u.orgId && u.role ? HOME[u.role] : '/welcome';
}
