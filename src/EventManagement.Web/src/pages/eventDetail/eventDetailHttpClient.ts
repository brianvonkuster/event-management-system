import { apiClient } from '@/http/apiClient';
import type { EventDetails, EventDetailsResponse, Registration, RegistrationResponse } from '@/pages/eventDetail/types';

export const eventDetailHttpClient = {
	getEvent: async (eventId: string, signal: AbortSignal): Promise<EventDetails> => {
		const response = await apiClient.get<EventDetailsResponse>(`/events/${eventId}`, { signal });

		return { ...response.data, startsAt: new Date(response.data.startsAt) };
	},

	getRegistrations: async (eventId: string, signal: AbortSignal): Promise<Registration[]> => {
		const response = await apiClient.get<RegistrationResponse[]>(`/events/${eventId}/registrations`, { signal });

		return response.data.map((item) => ({ ...item, registeredAt: new Date(item.registeredAt) }));
	},
};
