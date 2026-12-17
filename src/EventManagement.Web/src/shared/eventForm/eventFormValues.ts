/** What a user can fill in about an event. The API takes the same fields to create one and to update one. */
export type EventInput = { title: string; description: string; startsAt: Date; maxCapacity: number };

/** What the form holds: the text of each input. The date is local time, as a `datetime-local` input gives it. */
export type EventFormValues = Record<keyof EventInput, string>;

const MillisecondsPerMinute = 60_000;

/** Writes a date as a `datetime-local` input needs it: in local time, without a time zone, and to the minute. */
const toLocalDateTime = (date: Date): string => {
	const shiftedToLocal = new Date(date.getTime() - date.getTimezoneOffset() * MillisecondsPerMinute);

	return shiftedToLocal.toISOString().slice(0, 'yyyy-MM-ddTHH:mm'.length);
};

/** Fills the form with an event, or with nothing for a new one. */
export const toFormValues = (event?: EventInput): EventFormValues =>
	event
		? {
				title: event.title,
				description: event.description,
				startsAt: toLocalDateTime(event.startsAt),
				maxCapacity: String(event.maxCapacity),
			}
		: { title: '', description: '', startsAt: '', maxCapacity: '' };

/** Reads a form that passed validation. `event` is what the form was filled with. */
export const toEventInput = (values: EventFormValues, event?: EventInput): EventInput => {
	// The form drops the seconds, and the API only accepts a date in the past when it is exactly the same
	const isSameDate = event && values.startsAt === toLocalDateTime(event.startsAt);

	return {
		title: values.title.trim(),
		description: values.description,
		// Without a time zone in the text, `new Date` reads it as local time
		startsAt: isSameDate ? event.startsAt : new Date(values.startsAt),
		maxCapacity: Number(values.maxCapacity),
	};
};
