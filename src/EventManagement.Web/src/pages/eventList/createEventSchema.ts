import { number, object, string } from 'yup';

import {
	capacityOutOfRangeMessage,
	DateNotInFutureMessage,
	TitleMissingMessage,
	tooLongMessage,
} from '@/shared/errorMessages';
import { MaxDescriptionLength, MaxMaxCapacity, MaxTitleLength } from '@/shared/eventLimits';

// One message covers a capacity that is missing, not a whole number, too low or too high
const capacityMessage = capacityOutOfRangeMessage(MaxMaxCapacity);

/** The same rules as the API's CreateEventRequestValidator, which checks them again. */
export const createEventSchema = object({
	title: string().trim().required(TitleMissingMessage).max(MaxTitleLength, tooLongMessage(MaxTitleLength)),
	description: string().max(MaxDescriptionLength, tooLongMessage(MaxDescriptionLength)),
	startsAt: string()
		.required(DateNotInFutureMessage)
		.test('in-future', DateNotInFutureMessage, (startsAt) => new Date(startsAt) > new Date()),
	maxCapacity: number()
		.typeError(capacityMessage)
		.required(capacityMessage)
		.integer(capacityMessage)
		.min(1, capacityMessage)
		.max(MaxMaxCapacity, capacityMessage),
});
