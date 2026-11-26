import { fail } from '@sveltejs/kit';
import { and, count, eq, inArray, sql } from 'drizzle-orm';
import { db, department, user } from '#lib/server/db/index.ts';
import { member } from '#lib/server/auth.ts';
import { savedUnique } from '#lib/server/errors.ts';
import { departmentOf, nameProblem } from '#lib/server/queries.ts';
import { MSG, field } from '#lib/rules.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const org = member(locals).orgId;
	return {
		rows: await db
			.select({ id: department.dep_id, name: department.dep_name, n: count(user.usr_id) })
			.from(department)
			.leftJoin(user, eq(user.dep_id, department.dep_id))
			.where(eq(department.org_id, org))
			.groupBy(department.dep_id)
			.orderBy(department.dep_name),
		// Every member, for the users list of the Edit popup.
		users: await db
			.select({
				id: user.usr_id,
				name: sql<string>`${user.usr_f_name} || ' ' || ${user.usr_l_name}`,
				role: user.usr_role,
				depId: user.dep_id
			})
			.from(user)
			.where(eq(user.org_id, org))
			.orderBy(user.usr_f_name, user.usr_l_name)
	};
};

const names = { id: department.dep_id, name: department.dep_name, org: department.org_id };

// Only the organization's own users can be ticked.
async function tickedUsers(orgId: number, f: FormData) {
	const ids = f.getAll('users').map(String);
	if (!ids.length) return [];
	const rows = await db
		.select({ id: user.usr_id })
		.from(user)
		.where(and(eq(user.org_id, orgId), inArray(user.usr_id, ids)));
	return rows.map((u) => u.id);
}

export const actions: Actions = {
	add: async ({ request, locals }) => {
		const org = member(locals).orgId,
			name = field(await request.formData(), 'name'),
			problem = await nameProblem(names, org, name);
		if (problem) return fail(400, { name, error: problem });
		const saved = await savedUnique(() =>
			db.insert(department).values({ org_id: org, dep_name: name })
		);
		if (!saved) return fail(400, { name, error: MSG.nameExists });
		return { message: MSG.recordSaved };
	},
	// The Edit popup: a new name and the users of the department. A ticked user moves here; an unticked user moves to the chosen department.
	edit: async ({ request, locals }) => {
		const org = member(locals).orgId,
			f = await request.formData(),
			id = Number(field(f, 'id')),
			name = field(f, 'name'),
			moveTo = Number(field(f, 'moveTo'));
		const dep = await departmentOf(org, id);
		if (!dep) return fail(404, { error: 'Department not found' });
		const problem = await nameProblem(names, org, name, id);
		if (problem) return fail(400, { error: `${dep.dep_name}: ${problem}` });
		const ticked = await tickedUsers(org, f);
		const inside = await db.select({ id: user.usr_id }).from(user).where(eq(user.dep_id, id));
		const removed = inside.map((u) => u.id).filter((u) => !ticked.includes(u));
		if (removed.length && (moveTo === id || !(await departmentOf(org, moveTo))))
			return fail(400, {
				error: `${dep.dep_name}: Choose a department for the users that you took out`
			});
		const saved = await savedUnique(() =>
			db.transaction(async (tx) => {
				await tx.update(department).set({ dep_name: name }).where(eq(department.dep_id, id));
				if (ticked.length)
					await tx.update(user).set({ dep_id: id }).where(inArray(user.usr_id, ticked));
				if (removed.length)
					await tx.update(user).set({ dep_id: moveTo }).where(inArray(user.usr_id, removed));
			})
		);
		if (!saved) return fail(400, { error: `${dep.dep_name}: ${MSG.nameExists}` });
		return { message: MSG.recordSaved };
	}
};
