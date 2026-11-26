import { createClient } from '@supabase/supabase-js';

/** Removes the data that earlier test runs made, and returns the ids that the tests use. */
export async function cleanTestData(sql) {
	// (GitHub Copilot and Perplexity come from screenshots.mjs.)
	const made = [
		'NotesBot',
		'MeetingAI',
		'PromptPal',
		'BrandWriter',
		'Otter.ai',
		'Grammarly',
		'GitHub Copilot',
		'Perplexity'
	];
	await sql`delete from audit_log_t where tol_id in (select tol_id from tool_t where tol_name in ${sql(made)})`;
	await sql`delete from request_t where tol_id in (select tol_id from tool_t where tol_name in ${sql(made)})`;
	await sql`delete from tool_t where tol_name in ${sql(made)}`;
	const [{ org_id: demo }] =
		await sql`select org_id from organization_t where org_name = 'Noctua Demo'`;
	const [{ org_id: other }] =
		await sql`select org_id from organization_t where org_name = 'Other Org Sdn Bhd'`;
	await sql`delete from department_t where org_id = ${demo} and dep_name = 'Legal'`;
	await sql`delete from category_t where org_id = ${demo} and cat_name = 'Image generator'`;
	// Tests 27 to 29 make an organization and invites, and move the two newcomers into organizations: undo that.
	await sql`update user_t set org_id = null, dep_id = null, usr_role = null where usr_email in ('newbie@satar.test', 'newbie2@satar.test')`;
	await sql`delete from invite_t where org_id in (${demo}, ${other}) or org_id in (select org_id from organization_t where org_name = 'Newbie Org')`;
	for (const t of ['category_t', 'department_t'])
		await sql`delete from ${sql(t)} where org_id in (select org_id from organization_t where org_name = 'Newbie Org')`;
	await sql`delete from organization_t where org_name = 'Newbie Org'`;
	await sql`update organization_t set org_active = true where org_id = ${other}`;
	// The user that test 20 adds: remove both the USER_T row and the Supabase Auth account.
	const authAdmin = createClient(
		process.env.PUBLIC_SUPABASE_URL,
		process.env.SUPABASE_SERVICE_ROLE_KEY,
		{ auth: { persistSession: false } }
	).auth.admin;
	for (const [u] of [
		await sql`delete from user_t where usr_email = 'aina@satar.test' returning usr_id`
	])
		if (u) await authAdmin.deleteUser(u.usr_id);
	const { data: authList } = await authAdmin.listUsers({ perPage: 1000 });
	for (const u of authList.users.filter((x) => x.email === 'aina@satar.test'))
		await authAdmin.deleteUser(u.id);
	const [cat] =
		await sql`select cat_id from category_t where org_id = ${demo} and cat_name = 'Chatbot'`;
	const [chat] =
		await sql`select tol_id from tool_t where org_id = ${demo} and tol_name = 'ChatGPT'`;
	return { demo, other, cat, chat };
}
