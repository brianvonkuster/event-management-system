import { describe, expect, it } from 'vitest';
import { ValidationError } from 'yup';

import { registerAttendeeSchema } from '@/pages/eventDetail/registerAttendeeSchema';

const validForm = { name: 'Maya Patel', email: 'maya@example.com' };

const messagesFor = async (changes: Record<string, unknown>): Promise<string[]> => {
	try {
		await registerAttendeeSchema.validate({ ...validForm, ...changes }, { abortEarly: false });
		return [];
	} catch (error) {
		return (error as ValidationError).errors;
	}
};

const emailOfLength = (length: number) => `${'a'.repeat(length - '@example.com'.length)}@example.com`;

describe('registerAttendeeSchema', () => {
	it.each([
		{ name: 'the longest name', changes: { name: 'a'.repeat(100) } },
		{ name: 'the longest email', changes: { email: emailOfLength(254) } },
		{ name: 'an email with spaces around it', changes: { email: ' maya@example.com ' } },
		{ name: 'an email with an accent', changes: { email: 'josé@example.com' } },
	])('accepts $name', async ({ changes }) => {
		expect(await messagesFor(changes)).toEqual([]);
	});

	it.each([
		{ name: 'no name', changes: { name: '' }, message: 'Enter a name.' },
		{ name: 'a blank name', changes: { name: '   ' }, message: 'Enter a name.' },
		{
			name: 'a name that is too long',
			changes: { name: 'a'.repeat(101) },
			message: 'Use 100 characters or fewer.',
		},
		{ name: 'no email', changes: { email: '' }, message: 'Enter an email address.' },
		{ name: 'a blank email', changes: { email: '   ' }, message: 'Enter an email address.' },
		{
			name: 'an email that is too long',
			changes: { email: emailOfLength(255) },
			message: 'Use 254 characters or fewer.',
		},
		...['maya', 'maya@', '@example.com', 'maya@home@example.com'].map((email) => ({
			name: `the email "${email}"`,
			changes: { email },
			message: 'Enter a valid email address, such as name@example.com.',
		})),
	])('refuses $name', async ({ changes, message }) => {
		expect(await messagesFor(changes)).toEqual([message]);
	});
});
