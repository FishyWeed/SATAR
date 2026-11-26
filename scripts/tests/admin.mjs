// Tests 18 to 24: the Administrator pages.
export default async function (t) {
	await dashboardAndUsers(t);
	await editUser(t);
	await departments(t);
	await categories(t);
	await auditLogAndReports(t);
}

// 18 Dashboard, 19 Manage Users
async function dashboardAndUsers(t) {
	const { sql, demo, emp1, rev, admin, record, appears, rows } = t;
	{
		const d = await admin.go('/admin');
		record(18, [
			d.h1 === 'Administrator Dashboard' && d.html.includes('Tools by risk level')
				? 'Counts by status and the risk chart appear'
				: 'Wrong page',
			appears(await rev.go('/admin'))
		]);
		const u = await admin.go('/admin/users'),
			users = (await sql`select count(*)::int n from user_t where org_id = ${demo}`)[0].n;
		record(19, [
			rows(u.html) === users
				? 'All users appear with role and department'
				: `${rows(u.html)} of ${users} users appear`,
			appears(await emp1.go('/admin/users'))
		]);
	}
}

// 20 Edit User (new users join with invite links, test 28)
async function editUser(t) {
	const { A, sql, admin, record } = t;
	{
		const id = async (email) =>
			(await sql`select usr_id, dep_id from user_t where usr_email = ${email}`)[0];
		const ben = await id(A.emp2.email),
			me = await id(A.adm1.email);
		// The Edit user popup posts to the Users page.
		record(20, [
			(
				await admin.go('/admin/users?/edit', {
					id: ben.usr_id,
					first: '',
					last: '',
					role: '',
					dep: ''
				})
			).msg,
			(
				await admin.go('/admin/users?/edit', {
					id: me.usr_id,
					first: 'Adam',
					last: 'Admin',
					role: 'Administrator',
					dep: me.dep_id
				})
			).msg,
			(
				await admin.go('/admin/users?/edit', {
					id: ben.usr_id,
					first: 'Ben',
					last: 'Employee',
					role: 'Employee',
					dep: ben.dep_id,
					active: 'on'
				})
			).msg
		]);
	}
}

// 21 Departments: add, then the Edit popup (rename and users; Ben Employee is the only user of Marketing). 22 Categories
async function departments(t) {
	const { A, sql, demo, admin, record } = t;
	{
		const dep = async (name) =>
			(await sql`select dep_id from department_t where org_id = ${demo} and dep_name = ${name}`)[0]
				.dep_id;
		const mkt = await dep('Marketing'),
			hr = await dep('HR'),
			ben = (await sql`select usr_id from user_t where usr_email = ${A.emp2.email}`)[0].usr_id;
		record(21, [
			(await admin.go('/admin/departments?/add', { name: 'A' })).msg,
			(await admin.go('/admin/departments?/add', { name: 'Finance' })).msg,
			(await admin.go('/admin/departments?/add', { name: 'Legal' })).msg,
			(await admin.go('/admin/departments?/edit', { id: mkt, name: 'A', users: ben })).msg,
			(await admin.go('/admin/departments?/edit', { id: mkt, name: 'Marketing' })).msg,
			(
				await admin.go('/admin/departments?/edit', {
					id: mkt,
					name: 'Marketing',
					users: ben,
					moveTo: hr
				})
			).msg
		]);
	}
}

// 22 Catalogue, Categories tab: the Add and Edit category popups (a tool can be in many categories), the None filter, and an Employee who tries to add
async function categories(t) {
	const { sql, demo, chat, emp1, admin, record, rows } = t;
	{
		// The Categories cell of the ChatGPT row (the keyword finds only ChatGPT).
		const chatCats = async () =>
			(await admin.go('/catalogue?q=ChatGPT')).html.match(
				/data-label="Categories">([^<]*)</
			)?.[1] ?? '';
		const cases = [
			(await admin.go('/catalogue?/add', { name: 'A' })).msg,
			(await admin.go('/catalogue?/add', { name: 'Chatbot' })).msg,
			(await admin.go('/catalogue?/add', { name: 'Image generator', tools: chat.tol_id })).msg
		];
		cases.push(
			(await chatCats()) === 'Chatbot, Image generator'
				? 'ChatGPT appears in Chatbot and Image generator'
				: 'ChatGPT is not in exactly these two categories'
		);
		const [img] =
			await sql`select cat_id from category_t where org_id = ${demo} and cat_name = 'Image generator'`;
		cases.push(
			(await admin.go('/catalogue?/edit', { id: img.cat_id, name: 'Image generator' })).msg
		);
		cases.push(
			(await chatCats()) === 'Chatbot'
				? 'ChatGPT is in Chatbot only'
				: 'ChatGPT is still in other categories'
		);
		const none = await admin.go('/catalogue?cat=none');
		const [{ n }] =
			await sql`select count(*)::int n from tool_t t where org_id = ${demo} and not exists (select 1 from tool_category_t c where c.tol_id = t.tol_id)`;
		cases.push(
			n > 0 && rows(none.html) === n
				? 'Only the tools in no category appear'
				: `${rows(none.html)} tools appear, ${n} have no category`
		);
		cases.push((await emp1.go('/catalogue?/add', { name: 'Hacked' })).msg);
		record(22, cases);
	}
}

// 23 Audit Log, 24 Reports (the plan uses November 2026, the month of the test run)
async function auditLogAndReports(t) {
	const { admin, record, rows } = t;
	{
		const a = await admin.go('/admin/audit?from=2026-11-10&to=2026-11-01'),
			b = await admin.go('/admin/audit?from=2026-11-01&to=2026-11-30');
		record(23, [
			a.msg,
			rows(b.html) > 0 && !b.msg ? 'The decisions of November 2026 appear' : b.msg || 'No rows'
		]);
		const r = await admin.go('/admin/reports?type=register&from=2026-11-01&to=2026-11-30');
		record(24, [
			(await admin.go('/admin/reports?type=&from=&to=')).msg,
			(await admin.go('/admin/reports?type=register&from=2026-11-10&to=2026-11-01')).msg,
			/<h2>AI Tool Register Report<\/h2>/.test(r.html)
				? 'The AI Tool Register Report appears'
				: 'No report'
		]);
	}
}
