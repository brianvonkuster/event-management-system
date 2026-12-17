import { page } from 'vitest/browser';

export type CreateEventInput = { title: string; description: string; startsAt: string; maxCapacity: string };

export class CreateEventModal {
	get dialog() {
		return page.getByRole('dialog', { name: 'New event' });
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

	get createButton() {
		return this.dialog.getByRole('button', { name: 'Create event' });
	}

	get cancelButton() {
		return this.dialog.getByRole('button', { name: 'Cancel' });
	}

	message(text: string) {
		return this.dialog.getByText(text, { exact: true });
	}

	async fill(input: CreateEventInput) {
		await this.titleInput.fill(input.title);
		await this.descriptionInput.fill(input.description);
		await this.startsAtInput.fill(input.startsAt);
		await this.maxCapacityInput.fill(input.maxCapacity);
	}
}
