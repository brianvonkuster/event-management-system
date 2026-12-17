/** The API leaves the description out of the list, to keep it small. */
export type EventListItem = {
	id: string;
	title: string;
	startsAt: Date;
	maxCapacity: number;
	registeredCount: number;
};

/** As the API sends it. JSON has no dates, so the HTTP client turns the text into one. */
export type EventListItemResponse = Omit<EventListItem, 'startsAt'> & { startsAt: string };

export type EventView = 'upcoming' | 'past';
