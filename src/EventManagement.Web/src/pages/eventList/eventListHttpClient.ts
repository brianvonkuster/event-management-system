import { apiClient } from '@/http/apiClient';
import type { CreateEventRequest, EventListItem, EventListItemResponse } from '@/pages/eventList/types';

export const eventListHttpClient = {
	getEvents: async (signal: AbortSignal): Promise<EventListItem[]> => {
		const response = await apiClient.get<EventListItemResponse[]>('/events', { signal });

		return response.data.map((item) => ({ ...item, startsAt: new Date(item.startsAt) }));
	},

	/** Returns the new event's id. */
	createEvent: async (request: CreateEventRequest): Promise<string> => {
		const response = await apiClient.post<{ id: string }>('/events', request);

		return response.data.id;
	},
};
