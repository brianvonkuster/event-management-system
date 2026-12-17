import type { EventListItem, EventView } from '@/pages/eventList/types';
import { isPast } from '@/shared/eventStatus';

/** Picks the events for a view, with the ones closest to now first. Expects them in the API's order, earliest first. */
export const eventsInView = (events: EventListItem[], view: EventView, now: Date): EventListItem[] =>
	view === 'past'
		? events.filter((event) => isPast(event, now)).reverse()
		: events.filter((event) => !isPast(event, now));
