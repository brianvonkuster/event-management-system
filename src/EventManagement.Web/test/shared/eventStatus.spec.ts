import { describe, expect, it } from 'vitest';

import { eventStatus } from '@/shared/eventStatus';

const now = new Date('2030-06-15T12:00:00Z');
const oneSecondAgo = new Date('2030-06-15T11:59:59Z');
const inOneSecond = new Date('2030-06-15T12:00:01Z');

describe('eventStatus', () => {
	it.each([
		{ startsAt: oneSecondAgo, registeredCount: 2, maxCapacity: 10, expectedLabel: 'Past' },
		{ startsAt: now, registeredCount: 2, maxCapacity: 10, expectedLabel: 'Past' },
		{ startsAt: oneSecondAgo, registeredCount: 10, maxCapacity: 10, expectedLabel: 'Past' },
		{ startsAt: inOneSecond, registeredCount: 2, maxCapacity: 10, expectedLabel: '8 places left' },
		{ startsAt: inOneSecond, registeredCount: 9, maxCapacity: 10, expectedLabel: '1 place left' },
		{ startsAt: inOneSecond, registeredCount: 10, maxCapacity: 10, expectedLabel: 'Full' },
	])(
		'is "$expectedLabel" at $startsAt with $registeredCount of $maxCapacity registered',
		({ expectedLabel, ...event }) => {
			expect(eventStatus(event, now).label).toBe(expectedLabel);
		}
	);
});
