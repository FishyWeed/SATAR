import type { UserRole } from '#lib/rules.ts';

export type MenuItem = [href: string, icon: string, label: string];

export const MENU: Record<UserRole, MenuItem[]> = {
	Owner: [['/owner', 'building', 'Organizations']],
	Employee: [
		['/employee', 'home', 'Home'],
		['/catalogue', 'register', 'Catalogue'],
		['/requests', 'inbox', 'My requests']
	],
	Manager: [
		['/manager', 'home', 'Home'],
		['/manager/requests', 'inbox', 'Department requests'],
		['/manager/tools', 'grid', 'Department tools'],
		['/catalogue', 'register', 'Catalogue']
	],
	Reviewer: [
		['/reviewer', 'home', 'Home'],
		['/reviewer/queue', 'shield-check', 'Risk review queue'],
		['/reviewer/overdue', 'hourglass', 'Overdue reviews'],
		['/catalogue', 'register', 'Catalogue']
	],
	Administrator: [
		['/admin', 'chart', 'Dashboard'],
		['/admin/users', 'users', 'Users'],
		['/admin/departments', 'building', 'Departments'],
		['/catalogue', 'register', 'Catalogue'],
		['/admin/audit', 'history', 'Audit log'],
		['/admin/reports', 'file', 'Reports']
	]
};

export const AUTH_PAGES = [
	'/login',
	'/signup',
	'/signup/check-email',
	'/forgot-password',
	'/reset-password'
];

/** The current menu item: the longest href that starts the path. */
export const currentHref = (menu: MenuItem[], path: string) =>
	menu
		.map(([href]) => href)
		.filter((href) => path === href || path.startsWith(href + '/'))
		.sort((a, b) => b.length - a.length)[0];
