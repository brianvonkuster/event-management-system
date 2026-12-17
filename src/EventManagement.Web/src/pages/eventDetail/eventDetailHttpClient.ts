import { apiClient } from '@/http/apiClient';
import type {
	EventDetails,
	EventDetailsResponse,
	RegisterAttendeeRequest,
	Registration,
	RegistrationResponse,
} from '@/pages/eventDetail/types';
import type { EventInput } from '@/shared/eventForm/eventFormValues';

const toEventDetails = (response: EventDetailsResponse): EventDetails => ({
	...response,
	startsAt: new Date(response.startsAt),
});

const toRegistration = (response: RegistrationResponse): Registration => ({
	...response,
	registeredAt: new Date(response.registeredAt),
});

// Something that is already gone counts as deleted, as that is what the user wanted
const deleteOptions = { validateStatus: (status: number) => status === 204 || status === 404 };

export const eventDetailHttpClient = {
	getEvent: async (eventId: string, signal: AbortSignal): Promise<EventDetails> => {
		const response = await apiClient.get<EventDetailsResponse>(`/events/${eventId}`, { signal });

		return toEventDetails(response.data);
	},

	updateEvent: async (eventId: string, event: EventInput): Promise<EventDetails> => {
		const response = await apiClient.put<EventDetailsResponse>(`/events/${eventId}`, event);

		return toEventDetails(response.data);
	},

	deleteEvent: async (eventId: string): Promise<void> => {
		await apiClient.delete(`/events/${eventId}`, deleteOptions);
	},

	getRegistrations: async (eventId: string, signal: AbortSignal): Promise<Registration[]> => {
		const response = await apiClient.get<RegistrationResponse[]>(`/events/${eventId}/registrations`, { signal });

		return response.data.map(toRegistration);
	},

	registerAttendee: async (eventId: string, request: RegisterAttendeeRequest): Promise<Registration> => {
		const response = await apiClient.post<RegistrationResponse>(`/events/${eventId}/registrations`, request);

		return toRegistration(response.data);
	},

	unregisterAttendee: async (eventId: string, registrationId: string): Promise<void> => {
		await apiClient.delete(`/events/${eventId}/registrations/${registrationId}`, deleteOptions);
	},
};
