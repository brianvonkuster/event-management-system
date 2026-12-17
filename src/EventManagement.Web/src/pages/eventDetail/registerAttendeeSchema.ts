import { object, string } from 'yup';

import { EmailInvalidMessage, EmailMissingMessage, NameMissingMessage, tooLongMessage } from '@/shared/errorMessages';

// The API enforces these too, in RegisterAttendeeRequestValidator.cs
const MaxNameLength = 100;
const MaxEmailLength = 254;

// As loose as the API's check. yup's own email() refuses addresses that the API accepts, such as josé@example.com.
const EmailPattern = /^[^@]+@[^@]+$/;

/** The same rules as the API's, apart from those that only it can check, such as who is already registered. */
export const registerAttendeeSchema = object({
	name: string().trim().required(NameMissingMessage).max(MaxNameLength, tooLongMessage(MaxNameLength)),
	email: string()
		.trim()
		.required(EmailMissingMessage)
		.max(MaxEmailLength, tooLongMessage(MaxEmailLength))
		.matches(EmailPattern, { message: EmailInvalidMessage, excludeEmptyString: true }),
});
