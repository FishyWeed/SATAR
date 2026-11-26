// Tests 14 to 17 (the Reviewer), and the cases of 5 to 7 that need every tool status.
export default async function (t) {
	await reviewerHomeAndQueue(t);
	await riskCheck(t);
	await overdueReviews(t);
	await casesWithEveryStatus(t);
}

// 14 Reviewer Home, 15 Risk Review Queue
async function reviewerHomeAndQueue(t) {
	const { sql, demo, mgr, rev, admin, record, appears, rows } = t;
	{
		const r = await rev.go('/reviewer');
		record(14, [
			r.h1 === 'Reviewer Home' && r.html.includes('NotesBot')
				? 'Cards and requests approved by managers appear'
				: 'Wrong page',
			appears(await mgr.go('/reviewer'))
		]);
		const q = await rev.go('/reviewer/queue'),
			pending = (
				await sql`select count(*)::int n from request_t where org_id = ${demo} and req_status = 'Pending Reviewer'`
			)[0].n;
		record(15, [
			rows(q.html) === pending && !q.html.includes('BrandWriter') && !q.html.includes('MeetingAI')
				? "Only requests with status 'Pending Reviewer' appear"
				: 'Wrong requests',
			appears(await admin.go('/reviewer/queue'))
		]);
	}
}

// 16 Risk Check
async function riskCheck(t) {
	const { sql, rev, reqId, record } = t;
	{
		const notes = `/reviewer/queue/${await reqId('NotesBot')}`,
			pal = `/reviewer/queue/${await reqId('PromptPal')}`;
		const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
		const tstatus = async (n) =>
			(await sql`select tol_status from tool_t where tol_name = ${n}`)[0].tol_status;
		const form = (risk, dataClass, reviewDate, decision) => ({
			risk,
			dataClass,
			conditions: risk ? 'No customer data' : '',
			reviewDate,
			decision,
			reason: risk ? 'Checked the terms of use' : ''
		});
		const out = [
			(await rev.go(notes, form('', '', '', ''))).msg,
			(await rev.go(notes, form('Medium', 'Internal', yesterday, 'Approve'))).msg
		];
		let r = await rev.go(notes, form('Medium', 'Internal', '2027-06-30', 'Approve'));
		out.push(`${r.msg}; tool status is '${await tstatus('NotesBot')}'`);
		r = await rev.go(pal, form('High', 'Public', '2027-06-30', 'Ban'));
		out.push(`${r.msg}; tool status is '${await tstatus('PromptPal')}'`);
		record(16, out);
	}
}

// 17 Overdue Reviews: TC2 first (no overdue tool), then two tools with past review dates
async function overdueReviews(t) {
	const { sql, demo, rev, record, cellTexts } = t;
	{
		const none = (await rev.go('/reviewer/overdue')).msg;
		await sql`insert into tool_t (org_id, tol_name, tol_vendor, tol_url, tol_status, tol_risk, tol_data_class, tol_conditions, tol_review_date) values
			(${demo}, 'Otter.ai', 'Otter', 'https://otter.ai', 'Approved', 'Medium', 'Internal', 'Internal meetings only', '2026-11-01'),
			(${demo}, 'Grammarly', 'Grammarly', 'https://grammarly.com', 'Approved', 'Low', 'Public', 'Public text only', '2026-10-15')`;
		const r = await rev.go('/reviewer/overdue'),
			list = cellTexts(r.html);
		record(17, [
			list.length === 2 && list[0].startsWith('Grammarly')
				? 'The 2 tools appear, oldest first'
				: `${list.length} tools appear`,
			none
		]);
	}
}

// More cases of 5, 6 and 7, now that tools have every status: ChatGPT and NotesBot Approved, PromptPal Banned,
async function casesWithEveryStatus(t) {
	const { sql, demo, chat, emp1, results, rows } = t;
	// MeetingAI Rejected (test 12) and BrandWriter Pending. An Employee requests only tools that are not approved or banned.
	{
		const id = async (n) =>
			(await sql`select tol_id from tool_t where org_id = ${demo} and tol_name = ${n}`)[0].tol_id;
		const [pal, meeting] = [await id('PromptPal'), await id('MeetingAI')];
		const list = await emp1.go('/catalogue');
		const trs = [
			...(list.html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '').matchAll(
				/<tr>([\s\S]*?)<\/tr>/g
			)
		].map((m) => m[1]);
		const rightButtons =
			trs.length > 0 &&
			trs.every((r) => r.includes('/requests/new?tool=') === !/>(Approved|Banned)</.test(r));
		const cats = await emp1.go('/catalogue?view=categories');
		results[5].push(
			rightButtons
				? 'Request appears only for the tools that are not approved or banned'
				: 'Wrong Request buttons',
			!cats.html.includes('view=categories') && rows(cats.html) === trs.length
				? 'Only the list of tools appears, with no Categories tab'
				: 'The Categories tab appears'
		);
		results[6].push(
			!(await emp1.go(`/catalogue/${chat.tol_id}`)).html.includes('Request this tool')
				? 'No Request this tool button'
				: 'The Request this tool button appears',
			(await emp1.go(`/catalogue/${meeting}`)).html.includes('Request this tool')
				? 'The Request this tool button appears'
				: 'No Request this tool button'
		);
		const existing = (tool) =>
			emp1.go('/requests/new', {
				mode: 'existing',
				tool,
				purpose: 'Use it for my reports',
				dataClass: 'Internal'
			});
		for (const t of ['', chat.tol_id, pal, meeting, meeting])
			results[7].push((await existing(t)).msg);
	}
}
