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

/**
 * The rules that the API has for an event, apart from those that only it can check, such as how many people are
 * registered. A past date is fine when it is still the initial one, so that a past event can be corrected.
 */
export const eventFormSchema = (initialStartsAt: string) =>
	object({
		title: string().trim().required(TitleMissingMessage).max(MaxTitleLength, tooLongMessage(MaxTitleLength)),
		description: string().max(MaxDescriptionLength, tooLongMessage(MaxDescriptionLength)),
		startsAt: string()
			.required(DateNotInFutureMessage)
			.test(
				'in-future',
				DateNotInFutureMessage,
				(startsAt) => startsAt === initialStartsAt || new Date(startsAt) > new Date()
			),
		maxCapacity: number()
			.typeError(capacityMessage)
			.required(capacityMessage)
			.integer(capacityMessage)
			.min(1, capacityMessage)
			.max(MaxMaxCapacity, capacityMessage),
	});
