import type { Locator } from 'vitest/browser';

/** Finds a row's cell by its column header, so that tests don't depend on the order of the columns. */
export const tableCell = (table: Locator, row: Locator, header: string): Locator => {
	const headers = table.getByRole('columnheader').elements();
	const columnIndex = headers.findIndex((element) => element.textContent?.trim() === header);
	if (columnIndex < 0) throw new Error(`There is no '${header}' column.`);

	return row.getByRole('cell').nth(columnIndex);
};
