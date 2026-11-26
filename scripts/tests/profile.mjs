// Tests 25 and 3: My Profile, then Reset Password (it changes the password of emp2).
export default async function (t) {
	await profileAndResetPassword(t);
}

// 25 My Profile (Change password link, Sign out), then 3 Reset Password with emp2 (it changes emp2's password)
async function profileAndResetPassword(t) {
	const { Session, emp2, record, appears } = t;
	{
		const s = await new Session().login('emp1');
		const change = await s.go('/reset-password');
		const out = await s.go('/profile?/signout', {});
		const after = await s.go('/employee');
		record(25, [
			appears(change),
			after.path === '/login' && out.path === '/'
				? 'The user is signed out and the landing page appears'
				: 'Still signed in'
		]);
		const r = [
			(await emp2.go('/reset-password', { password: 'abc', confirm: 'abc' })).msg,
			(await emp2.go('/reset-password', { password: 'NewPass#2027', confirm: 'NewPass#2028' })).msg
		];
		const ok = await emp2.go('/reset-password', {
			password: 'NewPass#2027',
			confirm: 'NewPass#2027'
		});
		r.push(
			ok.path === '/login' && /Password saved/.test(ok.html)
				? 'Password saved. Please sign in'
				: ok.msg || 'No message'
		);
		record(3, r);
	}
}
