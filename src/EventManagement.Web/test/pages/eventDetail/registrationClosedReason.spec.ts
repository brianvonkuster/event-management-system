import { describe, expect, it } from 'vitest';

import { registrationClosedReason } from '@/pages/eventDetail/registrationClosedReason';

const now = new Date('2030-06-15T12:00:00Z');
const inOneSecond = new Date('2030-06-15T12:00:01Z');

const startedReason = 'Registration is closed, because this event has already started.';
const fullReason = 'Registration is closed, because this event is full.';

describe('registrationClosedReason', () => {
	it.each([
		{ name: 'the last place is free', startsAt: inOneSecond, registeredCount: 9, expectedReason: null },
		{ name: 'every place is taken', startsAt: inOneSecond, registeredCount: 10, expectedReason: fullReason },
		{ name: 'the event starts now', startsAt: now, registeredCount: 9, expectedReason: startedReason },
		{ name: 'a full event has started', startsAt: now, registeredCount: 10, expectedReason: startedReason },
	])('is "$expectedReason" when $name', ({ startsAt, registeredCount, expectedReason }) => {
		expect(registrationClosedReason({ startsAt, registeredCount, maxCapacity: 10 }, now)).toBe(expectedReason);
	});
});
