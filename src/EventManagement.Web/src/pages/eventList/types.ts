export type EventListItem = {
	id: string;
	title: string;
	startsAt: Date;
	maxCapacity: number;
	registeredCount: number;
};

export type EventListItemResponse = Omit<EventListItem, 'startsAt'> & { startsAt: string };

export type CreateEventRequest = {
	title: string;
	description: string;
	startsAt: Date;
	maxCapacity: number;
};

/** The date is local time, as a `datetime-local` input gives it. */
export type CreateEventForm = Omit<CreateEventRequest, 'startsAt'> & { startsAt: string };

export type EventView = 'upcoming' | 'past';
