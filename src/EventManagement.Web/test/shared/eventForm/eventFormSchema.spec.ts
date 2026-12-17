import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ValidationError } from 'yup';

import { eventFormSchema } from '@/shared/eventForm/eventFormSchema';

const validForm = { title: 'Film night', description: '', startsAt: '2030-06-16T12:00', maxCapacity: '10' };

const messagesFor = async (changes: Record<string, unknown>, initialStartsAt = ''): Promise<string[]> => {
	try {
		await eventFormSchema(initialStartsAt).validate({ ...validForm, ...changes }, { abortEarly: false });
		return [];
	} catch (error) {
		return [...new Set((error as ValidationError).errors)];
	}
};

describe('eventFormSchema', () => {
	beforeEach(() => {
		vi.useFakeTimers({ now: new Date('2030-06-15T12:00') });
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it.each([
		{ name: 'the longest title', changes: { title: 'a'.repeat(100) } },
		{ name: 'no description', changes: { description: '' } },
		{ name: 'the longest description', changes: { description: 'a'.repeat(2_000) } },
		{ name: 'a date one minute ahead', changes: { startsAt: '2030-06-15T12:01' } },
		{ name: 'the smallest capacity', changes: { maxCapacity: '1' } },
		{ name: 'the largest capacity', changes: { maxCapacity: '100000' } },
	])('accepts $name', async ({ changes }) => {
		expect(await messagesFor(changes)).toEqual([]);
	});

	it.each([
		{ name: 'no title', changes: { title: '' }, message: 'Enter a title.' },
		{ name: 'a blank title', changes: { title: '   ' }, message: 'Enter a title.' },
		{
			name: 'a title that is too long',
			changes: { title: 'a'.repeat(101) },
			message: 'Use 100 characters or fewer.',
		},
		{
			name: 'a description that is too long',
			changes: { description: 'a'.repeat(2_001) },
			message: 'Use 2,000 characters or fewer.',
		},
		{ name: 'no date', changes: { startsAt: '' }, message: 'Choose a date and time in the future.' },
		{
			name: 'the current time',
			changes: { startsAt: '2030-06-15T12:00' },
			message: 'Choose a date and time in the future.',
		},
		{ name: 'no capacity', changes: { maxCapacity: '' }, message: 'Enter a number from 1 to 100,000.' },
		{ name: 'a capacity of 0', changes: { maxCapacity: '0' }, message: 'Enter a number from 1 to 100,000.' },
		{ name: 'half a place', changes: { maxCapacity: '1.5' }, message: 'Enter a number from 1 to 100,000.' },
		{
			name: 'a capacity that is too large',
			changes: { maxCapacity: '100001' },
			message: 'Enter a number from 1 to 100,000.',
		},
	])('refuses $name', async ({ changes, message }) => {
		expect(await messagesFor(changes)).toEqual([message]);
	});

	describe('for an event that has already started', () => {
		const initialStartsAt = '2030-06-01T18:00';

		it('accepts its own date', async () => {
			expect(await messagesFor({ startsAt: initialStartsAt }, initialStartsAt)).toEqual([]);
		});

		it('refuses another date in the past', async () => {
			expect(await messagesFor({ startsAt: '2030-06-02T18:00' }, initialStartsAt)).toEqual([
				'Choose a date and time in the future.',
			]);
		});

		it('still refuses no date', async () => {
			expect(await messagesFor({ startsAt: '' }, initialStartsAt)).toEqual([
				'Choose a date and time in the future.',
			]);
		});
	});
});
