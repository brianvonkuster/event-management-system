import type { Locator } from 'vitest/browser';

import { tableCell } from '@test/testUtils/tableCell';

export class AttendeeRow {
	constructor(
		private readonly table: Locator,
		private readonly row: Locator
	) {}

	get name() {
		return tableCell(this.table, this.row, 'Name');
	}

	get email() {
		return tableCell(this.table, this.row, 'Email');
	}

	get registeredOn() {
		return tableCell(this.table, this.row, 'Registered on');
	}
}
