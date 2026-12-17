// The same wording as the API's own validation messages
export const TitleMissingMessage = 'Enter a title.';
export const tooLongMessage = (maxLength: number) => `Use ${maxLength.toLocaleString()} characters or fewer.`;
export const DateNotInFutureMessage = 'Choose a date and time in the future.';
export const capacityOutOfRangeMessage = (maxCapacity: number) =>
	`Enter a number from 1 to ${maxCapacity.toLocaleString()}.`;
export const NameMissingMessage = 'Enter a name.';
export const EmailMissingMessage = 'Enter an email address.';
export const EmailInvalidMessage = 'Enter a valid email address, such as name@example.com.';

export const CreateEventFailedMessage = 'The event was not created. Please try again.';
export const UpdateEventFailedMessage = 'The event was not updated. Please try again.';
export const DeleteEventFailedMessage = 'The event was not deleted. Please try again.';
export const RegisterFailedMessage = 'The attendee was not registered. Please try again.';
export const unregisterFailedMessage = (name: string) => `${name} was not unregistered. Please try again.`;
