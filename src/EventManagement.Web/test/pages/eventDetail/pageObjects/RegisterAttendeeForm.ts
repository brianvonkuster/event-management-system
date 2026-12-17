import { page } from 'vitest/browser';

export type RegisterAttendeeInput = { name: string; email: string };

export class RegisterAttendeeForm {
	get form() {
		return page.getByRole('form', { name: 'Register an attendee' });
	}

	get nameInput() {
		return this.form.getByLabelText('Name');
	}

	get emailInput() {
		return this.form.getByLabelText('Email');
	}

	get registerButton() {
		return this.form.getByRole('button', { name: 'Register' });
	}

	message(text: string) {
		return this.form.getByText(text, { exact: true });
	}

	async fill(input: RegisterAttendeeInput) {
		await this.nameInput.fill(input.name);
		await this.emailInput.fill(input.email);
	}
}
