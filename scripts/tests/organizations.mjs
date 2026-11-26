// Tests 26 to 31 and more of 19: sign-up, organizations, invites and the Owner.
export default async function (t) {
	await landingAndCheckEmail(t);
	await signUp(t);
	await welcome(t);
	await inviteUser(t);
	await join(t);
	await owner(t);
}

// 26 Landing page and 28 Check your email (record numbers = screen numbers of the report)
async function landingAndCheckEmail(t) {
	const { Session, emp1, record } = t;
	record(26, [
		(await new Session().go('/')).h1.startsWith('Keep watch over')
			? 'The landing page appears with Get started and Sign in'
			: 'Wrong page',
		(await emp1.go('/')).html.includes('Open SATAR')
			? 'The landing page appears with Open SATAR'
			: 'Wrong page'
	]);
	record(28, [
		(await new Session().go('/signup/check-email?email=gopal%40example.com')).html.includes(
			'gopal@example.com'
		)
			? 'The Check your email page appears with the email address'
			: 'Wrong page'
	]);
}

// 27 Sign Up: only the checks before Supabase sends an email (no email is sent in the tests)
async function signUp(t) {
	const { Session, A, record } = t;
	{
		const s = new Session();
		const up = (first, email, password, confirm) =>
			s.go('/signup', { first, last: first ? 'Test' : '', email, password, confirm });
		record(27, [
			(await up('', '', '', '')).msg,
			(await up('Gopal', A.newbie.email, 'NewPass#2027', 'NewPass#2027')).msg,
			(await up('Ivan', 'ivan@satar.test', 'NewPass#2027', 'NewPass#2028')).msg
		]);
	}
}

// 29 Welcome and Create organization (newbie creates "Newbie Org")
async function welcome(t) {
	const { Session, sql, emp1, record, appears } = t;
	{
		const nb = await new Session().login('newbie');
		const w = await nb.go('/welcome');
		const bad = await nb.go('/welcome?/create', { orgName: 'A', depName: 'IT' });
		const ok = await nb.go('/welcome?/create', { orgName: 'Newbie Org', depName: 'IT' });
		const cats = (
			await sql`select count(*)::int n from category_t c join organization_t o using (org_id) where o.org_name = 'Newbie Org'`
		)[0].n;
		record(29, [
			w.h1 === 'Welcome, Gopal' ? 'The Welcome page appears with both choices' : appears(w),
			appears(await emp1.go('/welcome')),
			bad.msg,
			ok.path === '/admin' && cats === 4
				? 'The organization is created with 4 starter categories; the Administrator Dashboard page appears'
				: `${appears(ok)} (${cats} categories)`
		]);
	}
}

// 19 (more) Invite user (the Administrator of Noctua Demo)
async function inviteUser(t) {
	const { sql, demo, admin, record, results } = t;
	const [fin] =
		await sql`select dep_id from department_t where org_id = ${demo} and dep_name = 'Finance'`;
	t.inviteLink = async (role, email = '') =>
		(await admin.go('/admin/users?/invite', { role, dep: fin.dep_id, email })).html.match(
			/<code>[^<]*\/join\/([0-9a-f]+)<\/code>/
		)?.[1];
	{
		const blank = await admin.go('/admin/users?/invite', { role: '', dep: '', email: '' });
		const code = await t.inviteLink('Employee');
		const open = await admin.go('/admin/users');
		record(19, [
			...results[19],
			blank.msg,
			code ? 'Invite created; the link appears with a Copy button' : 'No link',
			open.html.includes(code ?? 'none') ? 'The invite appears in Open invites' : 'Not listed'
		]);
	}
}

// 30 Join with an invite link
async function join(t) {
	const { Session, sql, emp1, record, text, appears } = t;
	{
		const code = await t.inviteLink('Employee'),
			locked = await t.inviteLink('Reviewer', 'someone@satar.test');
		const visitor = await new Session().go(`/join/${code}`);
		const nb2 = await new Session().login('newbie2');
		const wrong = await nb2.go(`/join/${locked}`);
		const asMember = await emp1.go(`/join/${code}`);
		const joined = await nb2.go(`/join/${code}`, {});
		const again = await new Session().go(`/join/${code}`);
		const late = await t.inviteLink('Employee');
		await sql`update invite_t set inv_expires = now() - interval '1 day' where inv_code = ${late}`;
		const expired = await new Session().go(`/join/${late}`);
		const msg = (r) => text(r.html.match(/role="alert"[^>]*>([\s\S]*?)<\/p>/)?.[1]);
		record(30, [
			visitor.html.includes('Create an account to join')
				? 'The invite appears with Sign in and Create account buttons'
				: 'Wrong page',
			msg(wrong),
			msg(asMember),
			joined.path === '/employee'
				? 'The user joins Noctua Demo; the Employee Home page appears'
				: appears(joined),
			msg(again),
			msg(expired)
		]);
	}
}

// 31 Owner: the Organizations page, and deactivating an organization
async function owner(t) {
	const { Session, A, demo, other, chat, emp1, admin, record, appears, rows, cellTexts } = t;
	{
		const ow = await new Session().login('owner');
		const page = await ow.go('/owner');
		const off = await ow.go('/owner?/toggle', { id: other });
		const blocked = await new Session().go('/login', {
			email: A.adm2.email,
			password: A.adm2.password
		});
		await ow.go('/owner?/toggle', { id: other });
		// Rename (a short name, then the same name again), manage Noctua Demo as its Administrator, then go back.
		const short = (await ow.go('/owner?/rename', { id: other, name: 'X' })).msg;
		const renamed = (await ow.go('/owner?/rename', { id: other, name: 'Other Org Sdn Bhd' })).msg;
		const managed = await ow.go('/owner?/manage', { id: demo });
		const users = await ow.go('/admin/users');
		const left = await ow.go('/owner?/leave', {});
		// The manage cookie counts only for the Owner: an Administrator who sets it still sees only their own organization.
		admin.jar.set('satar-manage', String(other));
		const forged = await admin.go('/admin/users');
		admin.jar.delete('satar-manage');
		record(31, [
			page.html.includes('Noctua Demo') && page.html.includes('Other Org Sdn Bhd')
				? 'All organizations appear with their users'
				: 'Wrong list',
			appears(await ow.go('/employee')),
			appears(await admin.go('/owner')),
			off.msg,
			blocked.msg,
			short,
			renamed,
			managed.path === '/admin' && managed.html.includes('You manage Noctua Demo')
				? 'The Administrator Dashboard of Noctua Demo appears, with the Owner banner'
				: 'Not managed',
			users.html.includes('emp1@satar.test') ? 'The users of Noctua Demo appear' : 'Wrong users',
			left.path === '/owner' ? appears(left) : 'Still managing',
			forged.html.includes('adm2@satar.test')
				? 'The users of Other Org Sdn Bhd appear'
				: 'Only the users of Noctua Demo appear'
		]);
	}
	// Isolation: organizations are apart: the Administrator of Other Org Sdn Bhd sees none of Noctua Demo's data
	{
		const ot = await new Session().login('adm2');
		const reg = await ot.go('/catalogue'),
			names = cellTexts(reg.html);
		record('iso', [
			names.length === 1 && names[0].startsWith('SecretTool')
				? 'Only SecretTool appears'
				: `${names.length} tools appear`,
			(await ot.go(`/catalogue/${chat.tol_id}`)).h1,
			(await emp1.go('/catalogue?q=Secret')).msg,
			(await ot.go('/admin/users')).html.includes('emp1@satar.test')
				? 'Users of Noctua Demo appear'
				: 'Only the users of Other Org Sdn Bhd appear',
			rows((await ot.go('/admin/audit?from=2026-11-01&to=2026-11-30')).html) === 0
				? 'No decisions of Noctua Demo appear'
				: 'Decisions of Noctua Demo appear'
		]);
	}
}
