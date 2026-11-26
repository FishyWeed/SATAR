// Runs the 25 unit test plans of the final report (section 7.0.9.2) against the running app (npm run dev),
// and writes the actual message and the result (Pass or Fail) of each test case to a JSON file.
// Usage: node scripts/unit-tests.mjs <test accounts JSON from seed-test> <results JSON>
// It changes data: run `npm run seed-test` first and afterwards (to reset the test passwords).
import { readFileSync, writeFileSync } from 'node:fs';
import postgres from 'postgres';
import { cleanTestData } from './lib/clean-test-data.mjs';
import { Session, appears, cellTexts, rows, text } from './lib/session.mjs';
import employeeTests from './tests/employee.mjs';
import managerTests from './tests/manager.mjs';
import reviewerTests from './tests/reviewer.mjs';
import adminTests from './tests/admin.mjs';
import organizationsTests from './tests/organizations.mjs';
import profileTests from './tests/profile.mjs';

process.loadEnvFile();
const [accountsFile, outFile] = process.argv.slice(2);
const A = JSON.parse(readFileSync(accountsFile, 'utf8'));
// The app to test: the dev server by default, or another address in SATAR_URL (for example the Netlify site).
const BASE = process.env.SATAR_URL ?? 'http://localhost:8888';
const sql = postgres(process.env.DATABASE_URL, { prepare: false });

const results = {};
const record = (n, list) => {
	results[n] = list;
};

const { demo, other, cat, chat } = await cleanTestData(sql);
const emp1 = await new Session(BASE, A).login('emp1'),
	emp2 = await new Session(BASE, A).login('emp2'),
	mgr = await new Session(BASE, A).login('mgr1');
const mgr2 = await new Session(BASE, A).login('mgr2'),
	rev = await new Session(BASE, A).login('rvw1'),
	admin = await new Session(BASE, A).login('adm1');
const req = (s, name, purpose) =>
	s.go('/requests/new', {
		name,
		vendor: 'Test vendor',
		url: `https://${name.toLowerCase()}.example`,
		cat: cat.cat_id,
		purpose,
		dataClass: 'Internal'
	});
const reqId = async (name) =>
	(
		await sql`select r.req_id from request_t r join tool_t t using (tol_id) where t.tol_name = ${name}`
	)[0].req_id;

const t = {
	Session: class extends Session {
		constructor() {
			super(BASE, A);
		}
	},
	text,
	appears,
	rows,
	cellTexts,
	record,
	sql,
	A,
	BASE,
	demo,
	other,
	cat,
	chat,
	emp1,
	emp2,
	mgr,
	mgr2,
	rev,
	admin,
	req,
	reqId,
	results
};
await employeeTests(t);
await managerTests(t);
await reviewerTests(t);
await adminTests(t);
await organizationsTests(t);
await profileTests(t);
await sql.end();

writeFileSync(outFile, JSON.stringify({ ranOn: new Date().toISOString(), results }, null, 1));
const total = Object.values(results).flat().length;
console.log(
	`Ran ${total} test cases in ${Object.keys(results).length} programs. Results: ${outFile}`
);
