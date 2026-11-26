// Tests 1, 2 and 4 to 9: sign in, the Employee pages and requests.
export default async function (t) {
	await signIn(t);
	await forgotPassword(t);
	await employeeHome(t);
	await catalogue(t);
	await toolDetails(t);
	await submitRequest(t);
	await myRequests(t);
	await requestDetails(t);
}

// 1 Sign In
async function signIn(t) {
	const { Session, A, record, appears } = t;
	{
		const s = new Session(),
			out = [];
		for (const [email, password] of [
			['', ''],
			['emp1@satar', ''],
			['emp1@satar.test', '123'],
			['emp1@satar.test', 'Wrong#Pass1']
		])
			out.push((await s.go('/login', { email, password })).msg);
		const r = await new Session().go('/login', { email: A.emp1.email, password: A.emp1.password });
		out.push(appears(r));
		record(1, out);
	}
}

// 2 Forgot Password
async function forgotPassword(t) {
	const { Session, A, record } = t;
	record(2, [
		(await new Session().go('/forgot-password', { email: '' })).msg,
		(await new Session().go('/forgot-password', { email: 'emp1@satar' })).msg,
		(await new Session().go('/forgot-password', { email: A.emp1.email })).msg
	]);
}

// 4 Employee Home
async function employeeHome(t) {
	const { Session, emp1, mgr, record, appears } = t;
	record(4, [
		(await emp1.go('/employee')).h1 === 'Employee Home'
			? 'Cards and recent requests of the employee appear'
			: 'Wrong page',
		appears(await mgr.go('/employee')),
		appears(await new Session().go('/employee'))
	]);
}

// 5 Catalogue (more cases after test 17)
async function catalogue(t) {
	const { sql, demo, emp1, record, rows, cellTexts } = t;
	{
		const all = await emp1.go('/catalogue?q='),
			chatQ = await emp1.go('/catalogue?q=chat');
		const total = (await sql`select count(*)::int n from tool_t where org_id = ${demo}`)[0].n;
		record(5, [
			rows(all.html) === total ? 'All tools appear' : `${rows(all.html)} of ${total} tools appear`,
			cellTexts(chatQ.html).every((t) => /chat/i.test(t)) && rows(chatQ.html) > 0
				? 'Only tools with "chat" in the name appear'
				: 'Other tools appear',
			(await emp1.go('/catalogue?q=' + 'x'.repeat(51))).msg,
			(await emp1.go('/catalogue?q=zzzz')).msg
		]);
	}
}

// 6 Tool Details (more cases after test 17)
async function toolDetails(t) {
	const { chat, emp1, record } = t;
	{
		const ok = await emp1.go(`/catalogue/${chat.tol_id}`);
		record(6, [
			ok.h1 === 'Tool Details' && ok.html.includes('ChatGPT')
				? `The details of tool ${chat.tol_id} appear`
				: 'Wrong page',
			(await emp1.go('/catalogue/9999')).h1,
			(await emp1.go('/catalogue/abc')).h1
		]);
	}
}

// 7 Submit Tool Request, new tool (TC4 makes NotesBot; the existing-tool cases run after test 17); then MeetingAI so that emp1 has 2 requests for test 8
async function submitRequest(t) {
	const { cat, emp1, req, record } = t;
	{
		const out = [
			(
				await emp1.go('/requests/new', {
					name: '',
					vendor: '',
					url: '',
					cat: '',
					purpose: '',
					dataClass: ''
				})
			).msg,
			(
				await emp1.go('/requests/new', {
					name: 'NotesBot',
					vendor: 'Test vendor',
					url: 'notesbot',
					cat: cat.cat_id,
					purpose: 'Summarize notes',
					dataClass: 'Internal'
				})
			).msg,
			(
				await emp1.go('/requests/new', {
					name: 'ChatGPT',
					vendor: 'OpenAI',
					url: 'https://chatgpt.com',
					cat: cat.cat_id,
					purpose: 'Draft emails',
					dataClass: 'Internal'
				})
			).msg,
			(await req(emp1, 'NotesBot', 'Summarize meeting notes')).msg
		];
		record(7, out);
		await req(emp1, 'MeetingAI', 'Write meeting minutes');
	}
}

// 8 My Requests
async function myRequests(t) {
	const { emp1, emp2, record, rows } = t;
	{
		const r = await emp1.go('/requests'),
			n = rows(r.html);
		record(8, [
			n === 2 ? 'The 2 requests appear with status and notes' : `${n} requests appear`,
			(await emp2.go('/requests')).msg
		]);
	}
}

// 9 Request Details
async function requestDetails(t) {
	const { emp1, emp2, reqId, record } = t;
	{
		const id = await reqId('NotesBot'),
			own = await emp1.go(`/requests/${id}`);
		record(9, [
			own.h1 === 'Request Details' && own.html.includes('s-steps')
				? 'The details and the steps of the request appear'
				: 'Wrong page',
			(await emp2.go(`/requests/${id}`)).h1
		]);
	}
}
