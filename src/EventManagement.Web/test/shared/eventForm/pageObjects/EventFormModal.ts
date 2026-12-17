import { expect } from 'vitest';
import { page } from 'vitest/browser';

export type EventFormInput = { title: string; description: string; startsAt: string; maxCapacity: string };

export class EventFormModal {
	constructor(
		private readonly header: string,
		private readonly submitLabel: string
	) {}

	get dialog() {
		return page.getByRole('dialog', { name: this.header });
	}

	get titleInput() {
		return this.dialog.getByLabelText('Title');
	}

	get descriptionInput() {
		return this.dialog.getByLabelText('Description', { exact: false });
	}

	get startsAtInput() {
		return this.dialog.getByLabelText('Date and time');
	}

	get maxCapacityInput() {
		return this.dialog.getByLabelText('Max capacity');
	}

	get submitButton() {
		return this.dialog.getByRole('button', { name: this.submitLabel });
	}

	get cancelButton() {
		return this.dialog.getByRole('button', { name: 'Cancel' });
	}

	message(text: string) {
		return this.dialog.getByText(text, { exact: true });
	}

	/** PrimeVue puts the cursor in the first field when the dialog has opened, even if it was in another one by then. */
	async waitUntilOpen() {
		await expect.element(this.dialog).toBeVisible();
		await expect.element(this.dialog).not.toHaveClass('p-dialog-enter-active');
	}

	async fill(input: EventFormInput) {
		await this.titleInput.fill(input.title);
		await this.descriptionInput.fill(input.description);
		await this.startsAtInput.fill(input.startsAt);
		await this.maxCapacityInput.fill(input.maxCapacity);
	}
}

export const createEventModal = new EventFormModal('New event', 'Create event');
export const editEventModal = new EventFormModal('Edit event', 'Save changes');
