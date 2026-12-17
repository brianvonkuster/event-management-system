// Undefined stands for the browser's own language
const dateTimeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** Formats a time in the reader's own language and time zone. */
export const formatDateTime = (dateTime: Date): string => dateTimeFormat.format(dateTime);
