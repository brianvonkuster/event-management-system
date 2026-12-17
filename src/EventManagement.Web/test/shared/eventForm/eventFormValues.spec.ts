import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { toEventInput, toFormValues } from '@/shared/eventForm/eventFormValues';

const event = {
	title: 'Film night',
	description: 'Blankets provided.',
	startsAt: new Date('2030-06-16T00:30:15.250Z'),
	maxCapacity: 40,
};

describe('eventFormValues', () => {
	beforeEach(() => {
		vi.stubEnv('TZ', 'America/Chicago');
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it('fills the form with the date in local time', () => {
		expect(toFormValues(event)).toEqual({
			title: 'Film night',
			description: 'Blankets provided.',
			startsAt: '2030-06-15T19:30',
			maxCapacity: '40',
		});
	});

	it('starts empty for a new event', () => {
		expect(toFormValues()).toEqual({ title: '', description: '', startsAt: '', maxCapacity: '' });
	});

	it('reads the date as local time, and leaves out spaces around the title', () => {
		const values = { ...toFormValues(), title: ' Film night ', startsAt: '2030-01-15T19:30', maxCapacity: '40' };

		expect(toEventInput(values)).toEqual({
			title: 'Film night',
			description: '',
			startsAt: new Date('2030-01-16T01:30:00Z'),
			maxCapacity: 40,
		});
	});

	it('keeps the exact time when the date was not changed', () => {
		const values = { ...toFormValues(event), title: 'Movie night' };

		expect(toEventInput(values, event)).toEqual({ ...event, title: 'Movie night' });
	});

	it('keeps the right hour when the clocks go back and an hour happens twice', () => {
		const secondHalfPastOne = new Date('2030-11-03T07:30:00Z');
		const eventAsClocksGoBack = { ...event, startsAt: secondHalfPastOne };

		expect(toEventInput(toFormValues(eventAsClocksGoBack), eventAsClocksGoBack).startsAt).toEqual(
			secondHalfPastOne
		);
	});

	it('uses the new date when it was changed', () => {
		const values = { ...toFormValues(event), startsAt: '2030-06-15T20:00' };

		expect(toEventInput(values, event).startsAt).toEqual(new Date('2030-06-16T01:00:00Z'));
	});
});
