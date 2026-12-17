/** What an event's status depends on. Both the list's events and the details page's event have these. */
export type EventOccupancy = { startsAt: Date; maxCapacity: number; registeredCount: number };

/** The severity is PrimeVue's name for the tag's color. */
export type EventStatus = { label: string; severity: 'secondary' | 'danger' | 'warn' | 'success' };

/** The API closes registration at the moment that an event starts. */
export const isPast = (event: Pick<EventOccupancy, 'startsAt'>, now: Date): boolean => event.startsAt <= now;

export const placesLeft = (event: EventOccupancy): number => event.maxCapacity - event.registeredCount;

/** Says whether people can still register. A past event shows as past even when it is full. */
export const eventStatus = (event: EventOccupancy, now: Date): EventStatus => {
	if (isPast(event, now)) return { label: 'Past', severity: 'secondary' };

	const places = placesLeft(event);
	if (places <= 0) return { label: 'Full', severity: 'danger' };
	if (places === 1) return { label: '1 place left', severity: 'warn' };

	return { label: `${places.toLocaleString()} places left`, severity: 'success' };
};
