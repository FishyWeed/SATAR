/** True if a database error is a UNIQUE violation (PostgreSQL code 23505). Drizzle may wrap the driver error in `cause`. */
function isUniqueViolation(e: unknown): boolean {
	const err = e as { code?: string; cause?: { code?: string } } | null;
	return err?.code === '23505' || err?.cause?.code === '23505';
}

/** Runs a save and returns false if a UNIQUE constraint stopped it. Other errors go on. */
export async function savedUnique(save: () => Promise<unknown>): Promise<boolean> {
	try {
		await save();
		return true;
	} catch (e) {
		if (isUniqueViolation(e)) return false;
		throw e;
	}
}
