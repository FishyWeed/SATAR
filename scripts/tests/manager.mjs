// Tests 10 to 13: the Manager pages and decisions.
export default async function (t) {
	await moreRequests(t);
	await managerHome(t);
	await departmentRequests(t);
	await reviewRequest(t);
	await departmentTools(t);
}

// more data for the manager and reviewer tests: one Marketing request, and PromptPal (Finance) for the Ban test
async function moreRequests(t) {
	const { emp1, emp2, req } = t;
	await req(emp2, 'BrandWriter', 'Write campaign text');
	await req(emp1, 'PromptPal', 'Prompt library');
}

// 10 Manager Home
async function managerHome(t) {
	const { emp1, mgr, record, appears } = t;
	{
		const r = await mgr.go('/manager');
		record(10, [
			r.h1 === 'Manager Home' && !r.html.includes('BrandWriter') && r.html.includes('NotesBot')
				? 'Cards and pending requests of Finance appear'
				: 'Wrong data',
			appears(await emp1.go('/manager'))
		]);
	}
}

// 11 Department Requests, TC1 (TC2 runs after the decisions)
async function departmentRequests(t) {
	const { mgr } = t;
	const deptList = await mgr.go('/manager/requests');
	t.tc11a =
		!deptList.html.includes('BrandWriter') && deptList.html.includes('NotesBot')
			? 'Only the requests of Finance staff appear'
			: 'Requests of other departments appear';
}

// 12 Review Request
async function reviewRequest(t) {
	const { sql, mgr, reqId, record } = t;
	{
		const notes = `/manager/requests/${await reqId('NotesBot')}`,
			meeting = `/manager/requests/${await reqId('MeetingAI')}`;
		const status = async (n) =>
			(await sql`select req_status from request_t where req_id = ${await reqId(n)}`)[0].req_status;
		const out = [
			(await mgr.go(notes, { decision: 'Approve', reason: '' })).msg,
			(await mgr.go(notes, { decision: 'Reject', reason: '' })).msg
		];
		let r = await mgr.go(notes, { decision: 'Approve', reason: 'Needed for reports' });
		out.push(`${r.msg}; status is '${await status('NotesBot')}'`);
		r = await mgr.go(meeting, { decision: 'Reject', reason: 'Not needed' });
		out.push(`${r.msg}; status is '${await status('MeetingAI')}'`);
		record(12, out);
		await mgr.go(`/manager/requests/${await reqId('PromptPal')}`, {
			decision: 'Approve',
			reason: 'Useful for the team'
		});
	}
	record(11, [t.tc11a, (await mgr.go('/manager/requests')).msg]);
}

// 13 Department Tools
async function departmentTools(t) {
	const { mgr, mgr2, record } = t;
	{
		const r = await mgr.go('/manager/tools');
		record(13, [
			r.html.includes('NotesBot') && !r.html.includes('BrandWriter')
				? 'The tools used by Finance staff appear'
				: 'Wrong tools',
			(await mgr2.go('/manager/tools')).msg
		]);
	}
}
