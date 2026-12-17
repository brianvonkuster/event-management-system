import { type EventOccupancy, isPast, placesLeft } from '@/shared/eventStatus';

/** Says why nobody can register for an event any more, or returns null while they can. */
export const registrationClosedReason = (event: EventOccupancy, now: Date): string | null => {
	if (isPast(event, now)) return 'Registration is closed, because this event has already started.';
	if (placesLeft(event) <= 0) return 'Registration is closed, because this event is full.';

	return null;
};
