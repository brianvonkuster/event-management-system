import { isAxiosError } from 'axios';

/** A message for each refused field, by field name. */
export type FieldErrors = Record<string, string>;

export const isNotFound = (error: unknown): boolean => isAxiosError(error) && error.response?.status === 404;

/** Returns the first message for each field that the API refused. It is empty for any other kind of error. */
export const fieldErrorsOf = (error: unknown): FieldErrors => {
	const errors: Record<string, string[]> =
		(isAxiosError(error) && error.response?.status === 400 && error.response.data?.errors) || {};

	return Object.fromEntries(Object.entries(errors).map(([field, messages]) => [field, messages[0]]));
};
