// The same wording as the API's own validation messages
export const TitleMissingMessage = 'Enter a title.';
export const tooLongMessage = (maxLength: number) => `Use ${maxLength.toLocaleString()} characters or fewer.`;
export const DateNotInFutureMessage = 'Choose a date and time in the future.';
export const capacityOutOfRangeMessage = (maxCapacity: number) =>
	`Enter a number from 1 to ${maxCapacity.toLocaleString()}.`;

export const CreateEventFailedMessage = 'The event was not created. Please try again.';
