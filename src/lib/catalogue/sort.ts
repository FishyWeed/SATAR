import { DATA_CLASSES, RISKS } from '#lib/rules.ts';

export const COLUMNS = [
	['name', 'Tool'],
	['categories', 'Categories'],
	['status', 'Status'],
	['risk', 'Risk'],
	['dataClass', 'Data class']
] as const;

type SortKey = (typeof COLUMNS)[number][0];
export type Sort = { key: SortKey; dir: 1 | -1 };
type Row = Record<SortKey, string | null>;

// Risk and data class sort by level (Low to High, Public to Restricted); empty values stay last.
function sortValue(row: Row, key: SortKey) {
	const v = row[key];
	if (v == null || v === '-') return null;
	if (key === 'risk') return RISKS.indexOf(v as never);
	if (key === 'dataClass') return DATA_CLASSES.indexOf(v as never);
	return v;
}

export function sortRows<T extends Row>(rows: T[], { key, dir }: Sort) {
	return [...rows].sort((a, b) => {
		const x = sortValue(a, key),
			y = sortValue(b, key);
		if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
		return dir * (typeof x === 'number' ? x - (y as number) : x.localeCompare(y as string));
	});
}

export const nextSort = (sort: Sort, key: SortKey): Sort => ({
	key,
	dir: sort.key === key ? (-sort.dir as 1 | -1) : 1
});
