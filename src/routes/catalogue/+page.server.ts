import { fail } from '@sveltejs/kit';
import { and, count, eq, inArray, sql } from 'drizzle-orm';
import { category, db, tool, toolCategory } from '#lib/server/db/index.ts';
import { member } from '#lib/server/auth.ts';
import { savedUnique } from '#lib/server/errors.ts';
import { categoryNames, nameProblem } from '#lib/server/queries.ts';
import { MSG, field, type ToolStatus } from '#lib/rules.ts';
import type { Actions, PageServerLoad } from './$types';

const STATUSES: ToolStatus[] = ['Pending', 'Approved', 'Rejected', 'Banned'];
const ADMIN_ONLY = 'Only the Administrator can change categories';
const toolCategoryIds = sql<
	number[]
>`coalesce((select array_agg(tc.cat_id) from tool_category_t tc where tc.tol_id = "tool_t"."tol_id"), '{}')`;

// Process 2.0: the catalogue of the organization for every member. The page gets every tool (and, on the Categories
// tab of the Administrator, every category with its number of tools) and filters them in the browser by keyword,
// category (or "none") and status, so a change shows at once. The filters in the URL set the first view.
export const load: PageServerLoad = async ({ url, locals }) => {
	const me = member(locals),
		org = me.orgId;
	const view =
		url.searchParams.get('view') === 'categories' && me.role === 'Administrator'
			? 'categories'
			: 'tools';
	const q = (url.searchParams.get('q') ?? '').trim(),
		catParam = url.searchParams.get('cat') ?? '';
	const status = STATUSES.includes(url.searchParams.get('status') as ToolStatus)
		? url.searchParams.get('status')!
		: '';
	const cat = catParam === 'none' ? 'none' : String(Number(catParam) || '');
	const [allCategories, tools, categories] = await Promise.all([
		db
			.select({ id: category.cat_id, name: category.cat_name })
			.from(category)
			.where(eq(category.org_id, org))
			.orderBy(category.cat_name),
		toolsOf(org),
		view === 'categories' ? categoriesWithCounts(org) : []
	]);
	return { view, q, cat, status, statuses: STATUSES, allCategories, tools, categories };
};

// The ids of its categories serve the category filter and the tick boxes of the category popups.
const toolsOf = (orgId: number) =>
	db
		.select({
			id: tool.tol_id,
			name: tool.tol_name,
			vendor: tool.tol_vendor,
			categories: categoryNames,
			catIds: toolCategoryIds,
			status: tool.tol_status,
			risk: tool.tol_risk,
			dataClass: tool.tol_data_class
		})
		.from(tool)
		.where(eq(tool.org_id, orgId))
		.orderBy(tool.tol_name);

const categoriesWithCounts = (orgId: number) =>
	db
		.select({ id: category.cat_id, name: category.cat_name, n: count(toolCategory.tol_id) })
		.from(category)
		.leftJoin(toolCategory, eq(toolCategory.cat_id, category.cat_id))
		.where(eq(category.org_id, orgId))
		.groupBy(category.cat_id)
		.orderBy(category.cat_name);

const names = { id: category.cat_id, name: category.cat_name, org: category.org_id };

// The ticked tools, kept to the organization's own tools.
async function tickedTools(orgId: number, f: FormData) {
	const ids = f.getAll('tools').map(Number).filter(Number.isInteger);
	return ids.length
		? (
				await db
					.select({ id: tool.tol_id })
					.from(tool)
					.where(and(eq(tool.org_id, orgId), inArray(tool.tol_id, ids)))
			).map((t) => t.id)
		: [];
}

export const actions: Actions = {
	add: async ({ request, locals }) => {
		const me = member(locals);
		if (me.role !== 'Administrator') return fail(403, { error: ADMIN_ONLY });
		const org = me.orgId,
			f = await request.formData(),
			name = field(f, 'name'),
			problem = await nameProblem(names, org, name);
		if (problem) return fail(400, { name, error: problem });
		const ticked = await tickedTools(org, f);
		const saved = await savedUnique(() =>
			db.transaction(async (tx) => {
				const [c] = await tx
					.insert(category)
					.values({ org_id: org, cat_name: name })
					.returning({ id: category.cat_id });
				if (ticked.length)
					await tx
						.insert(toolCategory)
						.values(ticked.map((t) => ({ org_id: org, tol_id: t, cat_id: c.id })));
			})
		);
		if (!saved) return fail(400, { name, error: MSG.nameExists });
		return { message: MSG.recordSaved };
	},
	// The Edit category popup: a new name and the tools in the category. A tool can be in many categories,
	// so an unticked tool only leaves this category; a tool in no category shows "-".
	edit: async ({ request, locals }) => {
		const me = member(locals);
		if (me.role !== 'Administrator') return fail(403, { error: ADMIN_ONLY });
		const org = me.orgId,
			f = await request.formData(),
			id = Number(field(f, 'id')),
			name = field(f, 'name');
		const [cat] = Number.isInteger(id)
			? await db
					.select()
					.from(category)
					.where(and(eq(category.cat_id, id), eq(category.org_id, org)))
			: [];
		if (!cat) return fail(404, { error: 'Category not found' });
		const problem = await nameProblem(names, org, name, id);
		if (problem) return fail(400, { error: `${cat.cat_name}: ${problem}` });
		const ticked = await tickedTools(org, f);
		const saved = await savedUnique(() =>
			db.transaction(async (tx) => {
				await tx.update(category).set({ cat_name: name }).where(eq(category.cat_id, id));
				await tx.delete(toolCategory).where(eq(toolCategory.cat_id, id));
				if (ticked.length)
					await tx
						.insert(toolCategory)
						.values(ticked.map((t) => ({ org_id: org, tol_id: t, cat_id: id })));
			})
		);
		if (!saved) return fail(400, { error: `${cat.cat_name}: ${MSG.nameExists}` });
		return { message: MSG.recordSaved };
	}
};
