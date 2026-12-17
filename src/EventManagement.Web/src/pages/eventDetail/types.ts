export type EventDetails = {
	id: string;
	title: string;
	description: string;
	startsAt: Date;
	maxCapacity: number;
	registeredCount: number;
};

export type EventDetailsResponse = Omit<EventDetails, 'startsAt'> & { startsAt: string };

export type Registration = {
	id: string;
	name: string;
	email: string;
	registeredAt: Date;
};

export type RegistrationResponse = Omit<Registration, 'registeredAt'> & { registeredAt: string };
