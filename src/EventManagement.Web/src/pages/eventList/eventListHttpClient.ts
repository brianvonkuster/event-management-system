import { apiClient } from '@/http/apiClient';
import type { EventListItem, EventListItemResponse } from '@/pages/eventList/types';
import type { EventInput } from '@/shared/eventForm/eventFormValues';

export const eventListHttpClient = {
	getEvents: async (signal: AbortSignal): Promise<EventListItem[]> => {
		const response = await apiClient.get<EventListItemResponse[]>('/events', { signal });

		return response.data.map((item) => ({ ...item, startsAt: new Date(item.startsAt) }));
	},

	/** Returns the new event's id. */
	createEvent: async (event: EventInput): Promise<string> => {
		const response = await apiClient.post<{ id: string }>('/events', event);

		return response.data.id;
	},
};
