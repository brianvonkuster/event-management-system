export type EventDetails = {
	id: string;
	title: string;
	description: string;
	startsAt: Date;
	maxCapacity: number;
	registeredCount: number;
};

/** As the API sends it. JSON has no dates, so the HTTP client turns the text into one. */
export type EventDetailsResponse = Omit<EventDetails, 'startsAt'> & { startsAt: string };

export type Registration = {
	id: string;
	name: string;
	email: string;
	registeredAt: Date;
};

/** As the API sends it, with the date as text. */
export type RegistrationResponse = Omit<Registration, 'registeredAt'> & { registeredAt: string };

export type RegisterAttendeeRequest = { name: string; email: string };
