export type EventOccupancy = { startsAt: Date; maxCapacity: number; registeredCount: number };

export type EventStatus = { label: string; severity: 'secondary' | 'danger' | 'warn' | 'success' };

/** The API closes registration at the moment that an event starts. */
export const isPast = (event: Pick<EventOccupancy, 'startsAt'>, now: Date): boolean => event.startsAt <= now;

export const eventStatus = (event: EventOccupancy, now: Date): EventStatus => {
	if (isPast(event, now)) return { label: 'Past', severity: 'secondary' };

	const placesLeft = event.maxCapacity - event.registeredCount;
	if (placesLeft <= 0) return { label: 'Full', severity: 'danger' };
	if (placesLeft === 1) return { label: '1 place left', severity: 'warn' };

	return { label: `${placesLeft.toLocaleString()} places left`, severity: 'success' };
};
