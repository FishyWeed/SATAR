import { fail } from '@sveltejs/kit';
import { and, eq, ilike, inArray, notInArray } from 'drizzle-orm';
import { category, db, request, tool, toolCategory } from '#lib/server/db/index.ts';
import { member, type Member } from '#lib/server/auth.ts';
import { savedUnique } from '#lib/server/errors.ts';
import { sameText } from '#lib/server/queries.ts';
import { DATA_CLASSES, MSG, field, isLength, isUrl, oneOf, type DataClass } from '#lib/rules.ts';
import type { Actions, PageServerLoad } from './$types';

// The existing tools an Employee can request: the organization's tools that are not approved (already allowed) or banned.
const requestable = (orgId: number) =>
	db
		.select({
			id: tool.tol_id,
			name: tool.tol_name,
			vendor: tool.tol_vendor,
			status: tool.tol_status
		})
		.from(tool)
		.where(and(eq(tool.org_id, orgId), notInArray(tool.tol_status, ['Approved', 'Banned'])))
		.orderBy(tool.tol_name);

// "?tool=<id>" (the Request buttons of the catalogue) opens the form for that existing tool.
export const load: PageServerLoad = async ({ locals, url }) => {
	const org = member(locals).orgId;
	const [categories, tools] = await Promise.all([
		db.select().from(category).where(eq(category.org_id, org)).orderBy(category.cat_name),
		requestable(org)
	]);
	const preset = tools.find((t) => t.id === Number(url.searchParams.get('tool')))?.id ?? 0;
	return {
		categories,
		tools,
		preset,
		mode: preset ? 'existing' : 'new',
		dataClasses: DATA_CLASSES
	};
};

// Process 3.0: validate the request, then save it with the status Pending Manager.
// A new tool must not be in the organization's register yet; it is saved (status Pending) together with the request.
// An existing tool must not be approved or banned, and the Employee must not have an open request for it already.
export const actions: Actions = {
	default: async ({ request: req, locals }) => {
		const me = member(locals),
			f = await req.formData();
		const form = {
			mode: field(f, 'mode') === 'existing' ? 'existing' : 'new',
			tool: Number(field(f, 'tool')),
			name: field(f, 'name'),
			vendor: field(f, 'vendor'),
			url: field(f, 'url'),
			cat: Number(field(f, 'cat')),
			purpose: field(f, 'purpose'),
			dataClass: field(f, 'dataClass')
		};
		const error =
			form.mode === 'existing' ? await requestExisting(me, form) : await requestNewTool(me, form);
		return error ? fail(400, { ...form, error }) : { message: MSG.submitted };
	}
};

type RequestForm = {
	tool: number;
	name: string;
	vendor: string;
	url: string;
	cat: number;
	purpose: string;
	dataClass: string;
};

const purposeOk = (form: RequestForm) =>
	isLength(form.purpose, 1, 500) && oneOf(DATA_CLASSES, form.dataClass);

const requestRow = (me: Member, toolId: number, form: RequestForm) => ({
	org_id: me.orgId,
	usr_id: me.id,
	tol_id: toolId,
	req_purpose: form.purpose,
	req_data_class: form.dataClass as DataClass
});

async function requestExisting(me: Member, form: RequestForm) {
	const [t] =
		Number.isInteger(form.tool) && form.tool > 0
			? await db
					.select({ id: tool.tol_id, status: tool.tol_status })
					.from(tool)
					.where(and(eq(tool.tol_id, form.tool), eq(tool.org_id, me.orgId)))
			: [];
	if (!t || !purposeOk(form)) return MSG.fields;
	if (t.status === 'Banned') return MSG.toolBanned;
	if (t.status === 'Approved') return MSG.toolApproved;
	const [open] = await db
		.select({ id: request.req_id })
		.from(request)
		.where(
			and(
				eq(request.tol_id, t.id),
				eq(request.usr_id, me.id),
				inArray(request.req_status, ['Pending Manager', 'Pending Reviewer'])
			)
		);
	if (open) return MSG.openRequest;
	await db.insert(request).values(requestRow(me, t.id, form));
	return '';
}

async function requestNewTool(me: Member, form: RequestForm) {
	const [cat] =
		Number.isInteger(form.cat) && form.cat > 0
			? await db
					.select()
					.from(category)
					.where(and(eq(category.cat_id, form.cat), eq(category.org_id, me.orgId)))
			: [];
	const toolOk = isLength(form.name, 2, 60) && isLength(form.vendor, 1, 60) && isUrl(form.url);
	if (!toolOk || !cat || !purposeOk(form)) return MSG.fields;
	const [found] = await db
		.select({ id: tool.tol_id })
		.from(tool)
		.where(and(eq(tool.org_id, me.orgId), ilike(tool.tol_name, sameText(form.name))));
	if (found) return MSG.toolExists;
	// The UNIQUE name constraint also stops two employees who submit the same tool at once.
	const saved = await savedUnique(() =>
		db.transaction(async (tx) => {
			const [t] = await tx
				.insert(tool)
				.values({
					org_id: me.orgId,
					tol_name: form.name,
					tol_vendor: form.vendor,
					tol_url: form.url
				})
				.returning({ id: tool.tol_id });
			await tx.insert(toolCategory).values({ org_id: me.orgId, tol_id: t.id, cat_id: form.cat });
			await tx.insert(request).values(requestRow(me, t.id, form));
		})
	);
	return saved ? '' : MSG.toolExists;
}
