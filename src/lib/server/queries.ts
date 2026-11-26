import { and, countDistinct, desc, eq, ilike, ne, sql } from 'drizzle-orm';
import type { PgColumn } from 'drizzle-orm/pg-core';
import { db, department, request, tool, user } from './db/index.ts';
import { MSG, isLength, type RequestStatus } from '#lib/rules.ts';

export function requestRows(where: { orgId: number; depId?: number; status?: RequestStatus }) {
	return db
		.select({
			id: request.req_id,
			date: request.req_date,
			status: request.req_status,
			purpose: request.req_purpose,
			dataClass: request.req_data_class,
			toolId: tool.tol_id,
			tool: tool.tol_name,
			employee: user.usr_f_name,
			employeeLast: user.usr_l_name,
			department: department.dep_name
		})
		.from(request)
		.innerJoin(tool, eq(request.tol_id, tool.tol_id))
		.innerJoin(user, eq(request.usr_id, user.usr_id))
		.innerJoin(department, eq(user.dep_id, department.dep_id))
		.where(
			and(
				eq(request.org_id, where.orgId),
				where.depId ? eq(user.dep_id, where.depId) : undefined,
				where.status ? eq(request.req_status, where.status) : undefined
			)
		)
		.orderBy(desc(request.req_date));
}

export function departmentTools(orgId: number, depId: number) {
	return db
		.select({
			id: tool.tol_id,
			name: tool.tol_name,
			status: tool.tol_status,
			risk: tool.tol_risk,
			dataClass: tool.tol_data_class,
			users: countDistinct(request.usr_id)
		})
		.from(request)
		.innerJoin(tool, eq(request.tol_id, tool.tol_id))
		.innerJoin(user, eq(request.usr_id, user.usr_id))
		.where(and(eq(request.org_id, orgId), eq(user.dep_id, depId)))
		.groupBy(tool.tol_id)
		.orderBy(tool.tol_name);
}

// The outer tool_t column is written in full: Drizzle leaves the table name out of a lone column in sql``, and then
// tc.tol_id would match itself.
export const categoryNames = sql<string>`coalesce((select string_agg(c.cat_name, ', ' order by c.cat_name) from tool_category_t tc
	join category_t c on c.cat_id = tc.cat_id where tc.tol_id = "tool_t"."tol_id"), '-')`;

/** A pattern for ILIKE that matches the text exactly (ignoring case): its wildcard characters are escaped. */
export const sameText = (s: string) => s.replace(/[\\%_]/g, '\\$&');

type NameColumns = { id: PgColumn; name: PgColumn; org: PgColumn };

/** Process 7.0: a name of 2 to 50 characters that no other row of the organization has. */
export async function nameProblem(columns: NameColumns, orgId: number, name: string, id?: number) {
	if (!isLength(name, 2, 50)) return MSG.nameLength;
	const [same] = await db
		.select({ id: columns.id })
		.from(columns.id.table)
		.where(
			and(
				eq(columns.org, orgId),
				ilike(columns.name, sameText(name)),
				id ? ne(columns.id, id) : undefined
			)
		);
	return same ? MSG.nameExists : '';
}

export async function departmentOf(orgId: number, id: number) {
	if (!Number.isInteger(id) || id <= 0) return undefined;
	const [dep] = await db
		.select()
		.from(department)
		.where(and(eq(department.dep_id, id), eq(department.org_id, orgId)));
	return dep;
}
