import type { EventDetailsResponse, RegistrationResponse } from '@/pages/eventDetail/types';
import type { EventListItemResponse } from '@/pages/eventList/types';

// Years away, so that the tests don't depend on today's date
export const UpcomingDate = '2099-06-15T23:30:00Z';
export const LaterUpcomingDate = '2099-08-01T15:00:00Z';
export const PastDate = '2001-03-10T18:00:00Z';
export const EarlierPastDate = '2000-11-05T18:00:00Z';

let lastId = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++lastId).padStart(12, '0')}`;

export const eventListItem = (values: Partial<EventListItemResponse> = {}): EventListItemResponse => ({
	id: nextId(),
	title: 'Board game night',
	startsAt: UpcomingDate,
	maxCapacity: 12,
	registeredCount: 5,
	...values,
});

export const eventDetails = (values: Partial<EventDetailsResponse> = {}): EventDetailsResponse => ({
	...eventListItem(),
	description: 'Bring a favorite game, or try one of ours.',
	...values,
});

export const registration = (values: Partial<RegistrationResponse> = {}): RegistrationResponse => ({
	id: nextId(),
	name: 'Maya Patel',
	email: 'maya.patel@example.com',
	registeredAt: '2025-05-01T14:15:00Z',
	...values,
});
