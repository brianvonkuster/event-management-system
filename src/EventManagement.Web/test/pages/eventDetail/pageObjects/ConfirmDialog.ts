import { page } from 'vitest/browser';

export class ConfirmDialog {
	constructor(
		private readonly header: string,
		private readonly confirmLabel: string
	) {}

	get dialog() {
		return page.getByRole('alertdialog', { name: this.header });
	}

	get confirmButton() {
		return this.dialog.getByRole('button', { name: this.confirmLabel });
	}

	get cancelButton() {
		return this.dialog.getByRole('button', { name: 'Cancel' });
	}

	question(text: string) {
		return this.dialog.getByText(text, { exact: true });
	}
}

export const deleteEventDialog = new ConfirmDialog('Delete event', 'Delete');
export const unregisterDialog = new ConfirmDialog('Unregister attendee', 'Unregister');
