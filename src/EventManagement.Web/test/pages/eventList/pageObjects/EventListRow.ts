import type { Locator } from 'vitest/browser';

import { tableCell } from '@test/testUtils/tableCell';

export class EventListRow {
	constructor(
		private readonly table: Locator,
		private readonly row: Locator
	) {}

	get titleLink() {
		return this.row.getByRole('link');
	}

	get date() {
		return tableCell(this.table, this.row, 'Date');
	}

	get registered() {
		return tableCell(this.table, this.row, 'Registered');
	}

	get status() {
		return tableCell(this.table, this.row, 'Status');
	}
}
